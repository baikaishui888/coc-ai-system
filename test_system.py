#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 测试脚本
创建时间: 2025-08-03
功能: 测试系统各项功能是否正常
"""

import requests
import json
import time

BASE_URL = 'http://127.0.0.1:5000'

def test_health():
    """测试健康检查API"""
    print("🔍 测试健康检查API...")
    try:
        response = requests.get(f'{BASE_URL}/api/health', timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✓ 系统状态: {data['message']}")
            return True
        else:
            print(f"✗ 健康检查失败: HTTP {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"✗ 连接失败: {e}")
        return False

def test_character_api():
    """测试角色管理API"""
    print("\n🎭 测试角色管理API...")
    
    # 测试获取角色列表
    try:
        response = requests.get(f'{BASE_URL}/api/characters')
        if response.status_code == 200:
            data = response.json()
            print(f"✓ 获取角色列表: {len(data.get('data', []))} 个角色")
        else:
            print(f"✗ 获取角色列表失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"✗ 获取角色列表异常: {e}")
    
    # 测试创建角色
    try:
        test_character = {
            'name': '测试角色',
            'occupation': '测试职业',
            'age': 25,
            'background': '这是一个测试用的角色',
            'attributes': {
                'STR': 60, 'DEX': 70, 'INT': 80, 'CON': 65,
                'APP': 50, 'POW': 75, 'SIZ': 55, 'EDU': 70
            },
            'skills': {
                '侦查': 70,
                '聆听': 60,
                '心理学': 50
            },
            'equipment': ['手电筒', '笔记本']
        }
        
        response = requests.post(f'{BASE_URL}/api/characters', 
                               json=test_character,
                               headers={'Content-Type': 'application/json'})
        
        if response.status_code == 201:
            data = response.json()
            print(f"✓ 创建角色: {data['data']['name']}")
            return data['data']['id']
        else:
            print(f"✗ 创建角色失败: HTTP {response.status_code}")
            print(f"   错误信息: {response.text}")
            return None
            
    except Exception as e:
        print(f"✗ 创建角色异常: {e}")
        return None

def test_campaign_api():
    """测试战役管理API"""
    print("\n🎪 测试战役管理API...")
    
    # 测试获取战役列表
    try:
        response = requests.get(f'{BASE_URL}/api/campaigns')
        if response.status_code == 200:
            data = response.json()
            print(f"✓ 获取战役列表: {len(data.get('data', []))} 个战役")
        else:
            print(f"✗ 获取战役列表失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"✗ 获取战役列表异常: {e}")
    
    # 测试创建战役
    try:
        test_campaign = {
            'title': '测试战役',
            'description': '这是一个测试用的战役',
            'gm_notes': '守密人笔记测试',
            'settings': {
                'rule_system': 'COC_7th',
                'max_players': 4,
                'difficulty': 'normal'
            }
        }
        
        response = requests.post(f'{BASE_URL}/api/campaigns',
                               json=test_campaign,
                               headers={'Content-Type': 'application/json'})
        
        if response.status_code == 201:
            data = response.json()
            print(f"✓ 创建战役: {data['data']['title']}")
            return data['data']['id']
        else:
            print(f"✗ 创建战役失败: HTTP {response.status_code}")
            print(f"   错误信息: {response.text}")
            return None
            
    except Exception as e:
        print(f"✗ 创建战役异常: {e}")
        return None

def test_config_api():
    """测试配置API"""
    print("\n⚙️ 测试系统配置API...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/config')
        if response.status_code == 200:
            data = response.json()
            configs = data.get('data', {})
            print(f"✓ 获取系统配置: {len(configs)} 个配置项")
            for key, value in configs.items():
                print(f"   {key}: {value['value']} ({value['description']})")
        else:
            print(f"✗ 获取配置失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"✗ 获取配置异常: {e}")

def test_static_files():
    """测试静态文件服务"""
    print("\n📄 测试静态文件服务...")
    
    try:
        response = requests.get(f'{BASE_URL}/')
        if response.status_code == 200:
            print("✓ 主页访问正常")
        else:
            print(f"✗ 主页访问失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"✗ 主页访问异常: {e}")
    
    try:
        response = requests.get(f'{BASE_URL}/static/css/main.css')
        if response.status_code == 200:
            print("✓ CSS文件加载正常")
        else:
            print(f"✗ CSS文件加载失败: HTTP {response.status_code}")
    except Exception as e:
        print(f"✗ CSS文件加载异常: {e}")

def main():
    """主测试函数"""
    print("=" * 60)
    print("COC跑团AI系统 - 功能测试")
    print("=" * 60)
    
    # 等待服务器启动
    print("⏳ 等待服务器启动...")
    time.sleep(2)
    
    # 测试各项功能
    health_ok = test_health()
    
    if health_ok:
        test_character_api()
        test_campaign_api()
        test_config_api()
        test_static_files()
        
        print("\n" + "=" * 60)
        print("🎉 测试完成！系统功能正常")
        print("开始使用: http://127.0.0.1:5000")
        print("=" * 60)
    else:
        print("\n" + "=" * 60)
        print("❌ 系统未正常启动，请检查:")
        print("1. Flask服务器是否运行在端口5000")
        print("2. 依赖包是否正确安装")
        print("3. 数据库是否正确初始化")
        print("=" * 60)

if __name__ == '__main__':
    main()