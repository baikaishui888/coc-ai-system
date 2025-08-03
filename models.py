#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 数据模型定义
创建时间: 2025-08-03
功能: 定义游戏相关的数据库模型
"""

from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from sqlalchemy.dialects.sqlite import JSON
import json

db = SQLAlchemy()

class Character(db.Model):
    """角色模型 - 存储COC角色信息"""
    __tablename__ = 'characters'
    
    # 基础字段
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, comment='角色姓名')
    occupation = db.Column(db.String(100), nullable=False, comment='职业')
    age = db.Column(db.Integer, nullable=False, comment='年龄')
    background = db.Column(db.Text, comment='角色背景故事')
    
    # JSON字段存储复杂数据
    attributes = db.Column(JSON, comment='角色属性(力量、敏捷等)')
    skills = db.Column(JSON, comment='技能列表及点数')
    equipment = db.Column(JSON, comment='装备列表')
    
    # 系统字段
    created_at = db.Column(db.DateTime, default=datetime.now, comment='创建时间')
    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now, comment='更新时间')
    is_active = db.Column(db.Boolean, default=True, comment='是否激活')
    
    def __init__(self, name, occupation, age, background='', attributes=None, skills=None, equipment=None):
        """初始化角色对象"""
        self.name = name
        self.occupation = occupation
        self.age = age
        self.background = background
        self.attributes = attributes or self._default_attributes()
        self.skills = skills or {}
        self.equipment = equipment or []
    
    def _default_attributes(self):
        """返回默认的COC角色属性"""
        return {
            'STR': 50,  # 力量
            'DEX': 50,  # 敏捷
            'INT': 50,  # 智力
            'CON': 50,  # 体质
            'APP': 50,  # 外貌
            'POW': 50,  # 意志力
            'SIZ': 50,  # 体型
            'EDU': 50,  # 教育
            'HP': 10,   # 生命值
            'MP': 10,   # 魔法值
            'SAN': 50   # 理智值
        }
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'name': self.name,
            'occupation': self.occupation,
            'age': self.age,
            'background': self.background,
            'attributes': self.attributes,
            'skills': self.skills,
            'equipment': self.equipment,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_active': self.is_active
        }
    
    def __repr__(self):
        return f'<Character {self.name}>'

class Campaign(db.Model):
    """战役模型 - 存储游戏战役信息"""
    __tablename__ = 'campaigns'
    
    # 基础字段
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, comment='战役标题')
    description = db.Column(db.Text, comment='战役描述')
    gm_notes = db.Column(db.Text, comment='守密人笔记')
    
    # 战役状态
    status = db.Column(db.String(20), default='planning', comment='战役状态: planning/running/completed/paused')
    
    # JSON字段存储设置
    settings = db.Column(JSON, comment='战役设置')
    
    # 系统字段
    created_at = db.Column(db.DateTime, default=datetime.now, comment='创建时间')
    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now, comment='更新时间')
    is_active = db.Column(db.Boolean, default=True, comment='是否激活')
    
    # 关系字段
    sessions = db.relationship('Session', backref='campaign', lazy=True, cascade='all, delete-orphan')
    
    def __init__(self, title, description='', gm_notes='', settings=None):
        """初始化战役对象"""
        self.title = title
        self.description = description
        self.gm_notes = gm_notes
        self.settings = settings or self._default_settings()
    
    def _default_settings(self):
        """返回默认战役设置"""
        return {
            'rule_system': 'COC_7th',
            'max_players': 6,
            'auto_save': True,
            'dice_system': 'percentile',
            'sanity_loss_rules': 'standard'
        }
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'gm_notes': self.gm_notes,
            'status': self.status,
            'settings': self.settings,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_active': self.is_active,
            'session_count': len(self.sessions) if self.sessions else 0
        }
    
    def __repr__(self):
        return f'<Campaign {self.title}>'

class Session(db.Model):
    """游戏会话模型 - 存储单次游戏会话信息"""
    __tablename__ = 'sessions'
    
    # 基础字段
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, comment='会话标题')
    description = db.Column(db.Text, comment='会话描述')
    
    # 会话状态
    status = db.Column(db.String(20), default='planned', comment='会话状态: planned/running/completed/cancelled')
    
    # 时间字段
    start_time = db.Column(db.DateTime, comment='开始时间')
    end_time = db.Column(db.DateTime, comment='结束时间')
    
    # 外键
    campaign_id = db.Column(db.Integer, db.ForeignKey('campaigns.id'), nullable=False, comment='所属战役ID')
    
    # 会话数据
    session_data = db.Column(JSON, comment='会话相关数据')
    
    # 系统字段
    created_at = db.Column(db.DateTime, default=datetime.now, comment='创建时间')
    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now, comment='更新时间')
    is_active = db.Column(db.Boolean, default=True, comment='是否激活')
    
    # 关系字段
    game_logs = db.relationship('GameLog', backref='session', lazy=True, cascade='all, delete-orphan')
    
    def __init__(self, campaign_id, title, description='', session_data=None):
        """初始化会话对象"""
        self.campaign_id = campaign_id
        self.title = title
        self.description = description
        self.session_data = session_data or {}
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'campaign_id': self.campaign_id,
            'session_data': self.session_data,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_active': self.is_active,
            'log_count': len(self.game_logs) if self.game_logs else 0
        }
    
    def __repr__(self):
        return f'<Session {self.title}>'

class GameLog(db.Model):
    """游戏日志模型 - 存储游戏过程中的各种事件"""
    __tablename__ = 'game_logs'
    
    # 基础字段
    id = db.Column(db.Integer, primary_key=True)
    log_type = db.Column(db.String(50), nullable=False, comment='日志类型: dice_roll/chat/action/system')
    content = db.Column(db.Text, nullable=False, comment='日志内容')
    
    # 外键
    session_id = db.Column(db.Integer, db.ForeignKey('sessions.id'), nullable=False, comment='所属会话ID')
    character_id = db.Column(db.Integer, db.ForeignKey('characters.id'), comment='相关角色ID')
    
    # 元数据
    extra_data = db.Column(JSON, comment='额外元数据')
    
    # 系统字段
    created_at = db.Column(db.DateTime, default=datetime.now, comment='创建时间')
    is_active = db.Column(db.Boolean, default=True, comment='是否激活')
    
    def __init__(self, session_id, log_type, content, character_id=None, extra_data=None):
        """初始化游戏日志对象"""
        self.session_id = session_id
        self.log_type = log_type
        self.content = content
        self.character_id = character_id
        self.extra_data = extra_data or {}
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'log_type': self.log_type,
            'content': self.content,
            'session_id': self.session_id,
            'character_id': self.character_id,
            'metadata': self.extra_data,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'is_active': self.is_active
        }
    
    def __repr__(self):
        return f'<GameLog {self.log_type}>'

class Config(db.Model):
    """系统配置模型 - 存储系统配置信息"""
    __tablename__ = 'configs'
    
    # 基础字段
    id = db.Column(db.Integer, primary_key=True)
    key = db.Column(db.String(100), unique=True, nullable=False, comment='配置键')
    value = db.Column(db.Text, nullable=False, comment='配置值')
    description = db.Column(db.String(500), comment='配置描述')
    
    # 系统字段
    created_at = db.Column(db.DateTime, default=datetime.now, comment='创建时间')
    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now, comment='更新时间')
    is_active = db.Column(db.Boolean, default=True, comment='是否激活')
    
    def __init__(self, key, value, description=''):
        """初始化配置对象"""
        self.key = key
        self.value = value
        self.description = description
    
    def to_dict(self):
        """转换为字典格式"""
        return {
            'id': self.id,
            'key': self.key,
            'value': self.value,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_active': self.is_active
        }
    
    def __repr__(self):
        return f'<Config {self.key}>'

# ==================== 数据库关系说明 ====================
"""
数据库关系结构:
1. Campaign (战役) -> Session (会话) : 一对多关系
2. Session (会话) -> GameLog (游戏日志) : 一对多关系
3. Character (角色) -> GameLog (游戏日志) : 一对多关系 (可选)

索引策略:
- campaigns.title: 加速战役搜索
- sessions.campaign_id: 加速会话查询
- game_logs.session_id: 加速日志查询
- game_logs.character_id: 加速角色相关日志查询
- configs.key: 唯一索引，加速配置查询
"""

# ==================== 数据验证函数 ====================

def validate_character_attributes(attributes):
    """验证角色属性数据"""
    required_attrs = ['STR', 'DEX', 'INT', 'CON', 'APP', 'POW', 'SIZ', 'EDU']
    
    if not isinstance(attributes, dict):
        return False, "属性数据必须为字典格式"
    
    for attr in required_attrs:
        if attr not in attributes:
            return False, f"缺少必要属性: {attr}"
        
        try:
            value = int(attributes[attr])
            if not (1 <= value <= 100):
                return False, f"属性 {attr} 值必须在1-100之间"
        except (ValueError, TypeError):
            return False, f"属性 {attr} 必须为整数"
    
    return True, "验证通过"

def validate_dice_roll_log(metadata):
    """验证骰子投掷日志元数据"""
    if not isinstance(metadata, dict):
        return False, "元数据必须为字典格式"
    
    required_fields = ['dice_type', 'result']
    for field in required_fields:
        if field not in metadata:
            return False, f"缺少必要字段: {field}"
    
    return True, "验证通过"