#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 快速启动脚本
创建时间: 2025-08-03
功能: 简化启动流程，解决兼容性问题
"""

from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import os
import sys

# 创建简化的Flask应用
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///coc_system.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'coc-ai-system-secret-key-2025'

# 初始化扩展
db = SQLAlchemy(app)
CORS(app)

# 简化的数据模型
class Character(db.Model):
    __tablename__ = 'characters'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    occupation = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'occupation': self.occupation,
            'age': self.age
        }

# 基础API路由
@app.route('/')
def index():
    return '''
    <h1>COC跑团AI系统</h1>
    <p>系统已成功启动！</p>
    <ul>
        <li><a href="/api/health">健康检查</a></li>
        <li><a href="/api/characters">角色列表</a></li>
        <li><a href="/static/index.html">AI助手界面</a></li>
    </ul>
    '''

@app.route('/api/health')
def health():
    return {'status': 'ok', 'message': 'COC跑团AI系统运行正常'}

@app.route('/api/characters')
def get_characters():
    """获取角色列表"""
    characters = Character.query.all()
    return {'data': [char.to_dict() for char in characters]}

def init_database():
    """初始化数据库"""
    print("正在初始化数据库...")
    
    # 创建表
    db.create_all()
    print("数据库表创建完成")
    
    # 检查是否已有数据
    if Character.query.count() == 0:
        # 创建示例角色
        sample_characters = [
            Character(name="约翰·史密斯", occupation="私家侦探", age=35),
            Character(name="艾米丽·卡特", occupation="考古学家", age=28),
            Character(name="迈克尔·布朗", occupation="医生", age=42)
        ]
        
        for char in sample_characters:
            db.session.add(char)
        
        db.session.commit()
        print(f"已创建 {len(sample_characters)} 个示例角色")
    
    print("数据库初始化完成！")

if __name__ == '__main__':
    with app.app_context():
        init_database()
    
    print("=" * 50)
    print("COC跑团AI系统启动")
    print("访问地址: http://localhost:5000")
    print("API文档: http://localhost:5000/api/health")
    print("按 Ctrl+C 停止服务器")
    print("=" * 50)
    
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )