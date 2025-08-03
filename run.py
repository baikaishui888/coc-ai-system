#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 启动脚本
创建时间: 2025-08-03
功能: 快速启动COC系统的便捷脚本
"""

import os
import sys
import subprocess
import argparse
from pathlib import Path

def check_python_version():
    """检查Python版本"""
    if sys.version_info < (3, 7):
        print("错误: 需要Python 3.7或更高版本")
        print(f"当前版本: Python {sys.version}")
        sys.exit(1)
    
    print(f"Python版本检查通过: {sys.version}")

def check_requirements():
    """检查依赖项"""
    requirements_file = Path(__file__).parent / 'requirements.txt'
    if not requirements_file.exists():
        print("警告: requirements.txt文件不存在")
        return False
    
    print("检查Python依赖包...")
    try:
        # 检查主要依赖包
        import flask
        import flask_sqlalchemy
        import flask_cors
        print("✓ 主要依赖包已安装")
        return True
    except ImportError as e:
        print(f"✗ 缺少依赖包: {e}")
        print("请运行: pip install -r requirements.txt")
        return False

def setup_environment():
    """设置环境变量"""
    env_vars = {
        'FLASK_APP': 'app.py',
        'FLASK_ENV': 'development',
        'FLASK_DEBUG': 'True'
    }
    
    for key, value in env_vars.items():
        if key not in os.environ:
            os.environ[key] = value
            print(f"设置环境变量: {key}={value}")

def init_database():
    """初始化数据库"""
    print("初始化数据库...")
    try:
        subprocess.run([sys.executable, 'init_db.py', 'init'], check=True)
        print("✓ 数据库初始化成功")
        return True
    except subprocess.CalledProcessError as e:
        print(f"✗ 数据库初始化失败: {e}")
        return False
    except FileNotFoundError:
        print("✗ 未找到init_db.py文件")
        return False

def start_server(host='127.0.0.1', port=5000, debug=True):
    """启动Flask服务器"""
    print(f"启动COC跑团AI系统...")
    print(f"服务器地址: http://{host}:{port}")
    print("按 Ctrl+C 停止服务器")
    print("-" * 50)
    
    try:
        from app import app
        app.run(host=host, port=port, debug=debug, threaded=True)
    except ImportError:
        print("✗ 无法导入app模块，请检查app.py文件")
        sys.exit(1)
    except Exception as e:
        print(f"✗ 服务器启动失败: {e}")
        sys.exit(1)

def main():
    """主函数"""
    parser = argparse.ArgumentParser(description='COC跑团AI系统启动脚本')
    parser.add_argument('--host', default='127.0.0.1', help='服务器主机地址 (默认: 127.0.0.1)')
    parser.add_argument('--port', type=int, default=5000, help='服务器端口 (默认: 5000)')
    parser.add_argument('--no-debug', action='store_true', help='关闭调试模式')
    parser.add_argument('--skip-deps', action='store_true', help='跳过依赖检查')
    parser.add_argument('--skip-db', action='store_true', help='跳过数据库初始化')
    parser.add_argument('--init-only', action='store_true', help='仅初始化数据库后退出')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("COC跑团AI系统启动脚本")
    print("=" * 60)
    
    # 检查Python版本
    check_python_version()
    
    # 检查依赖项
    if not args.skip_deps:
        if not check_requirements():
            response = input("是否继续启动? (y/N): ")
            if response.lower() not in ['y', 'yes']:
                sys.exit(1)
    
    # 设置环境变量
    setup_environment()
    
    # 初始化数据库
    if not args.skip_db:
        db_file = Path(__file__).parent / 'coc_system.db'
        if not db_file.exists() or args.init_only:
            if not init_database():
                print("数据库初始化失败，无法启动服务器")
                sys.exit(1)
        else:
            print("✓ 数据库已存在，跳过初始化")
    
    # 如果只是初始化数据库，则退出
    if args.init_only:
        print("数据库初始化完成，退出程序")
        return
    
    # 启动服务器
    start_server(
        host=args.host, 
        port=args.port, 
        debug=not args.no_debug
    )

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n服务器已停止")
    except Exception as e:
        print(f"\n意外错误: {e}")
        sys.exit(1)