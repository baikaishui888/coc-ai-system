#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 配置管理
创建时间: 2025-08-03
功能: 管理应用程序配置
"""

import os
from datetime import timedelta

class Config:
    """应用程序基础配置类"""
    
    # ==================== 基础配置 ====================
    
    # 密钥配置
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'coc-ai-system-secret-key-2025'
    
    # 应用配置
    APP_NAME = 'COC跑团AI系统'
    VERSION = '1.0.0'
    DEBUG = os.environ.get('FLASK_DEBUG', 'True').lower() in ['true', '1', 'yes']
    
    # ==================== 数据库配置 ====================
    
    # SQLite数据库配置
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(os.path.abspath(os.path.dirname(__file__)), 'coc_system.db')
    
    # SQLAlchemy配置
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_RECORD_QUERIES = True
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 300,
    }
    
    # 数据库连接池配置
    SQLALCHEMY_POOL_SIZE = 10
    SQLALCHEMY_POOL_TIMEOUT = 20
    SQLALCHEMY_POOL_RECYCLE = -1
    SQLALCHEMY_MAX_OVERFLOW = 0
    
    # ==================== Flask配置 ====================
    
    # JSON配置
    JSON_AS_ASCII = False  # 支持中文字符
    JSONIFY_PRETTYPRINT_REGULAR = True  # 格式化JSON输出
    
    # 请求配置
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB最大请求大小
    
    # 会话配置
    PERMANENT_SESSION_LIFETIME = timedelta(hours=24)
    
    # ==================== CORS配置 ====================
    
    # 跨域资源共享配置
    CORS_ORIGINS = [
        'http://localhost:3000',
        'http://localhost:8080',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:8080',
        # 在生产环境中添加实际的前端域名
    ]
    
    CORS_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    CORS_ALLOW_HEADERS = [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin'
    ]
    
    # ==================== 文件上传配置 ====================
    
    # 上传文件配置
    UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads')
    ALLOWED_EXTENSIONS = {'txt', 'pdf', 'png', 'jpg', 'jpeg', 'gif', 'json'}
    MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
    
    # 静态文件配置
    STATIC_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'static')
    STATIC_URL_PATH = '/static'
    
    # ==================== 日志配置 ====================
    
    # 日志级别
    LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO').upper()
    
    # 日志文件配置
    LOG_FILE = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'logs', 'coc_system.log')
    LOG_MAX_SIZE = 10 * 1024 * 1024  # 10MB
    LOG_BACKUP_COUNT = 5
    
    # ==================== 缓存配置 ====================
    
    # 简单内存缓存配置
    CACHE_TYPE = 'simple'
    CACHE_DEFAULT_TIMEOUT = 300  # 5分钟
    
    # ==================== API配置 ====================
    
    # API版本配置
    API_VERSION = 'v1'
    API_PREFIX = '/api'
    
    # 分页配置
    DEFAULT_PAGE_SIZE = 20
    MAX_PAGE_SIZE = 100
    
    # API限流配置
    RATELIMIT_ENABLED = True
    RATELIMIT_DEFAULT = '100 per hour'
    RATELIMIT_STORAGE_URL = 'memory://'
    
    # ==================== 游戏相关配置 ====================
    
    # COC游戏规则配置
    COC_RULE_VERSION = '7th'  # COC规则版本
    DEFAULT_ATTRIBUTES = {
        'STR': 50, 'DEX': 50, 'INT': 50, 'CON': 50,
        'APP': 50, 'POW': 50, 'SIZ': 50, 'EDU': 50
    }
    
    # 骰子系统配置
    DICE_SYSTEM = 'percentile'
    MAX_DICE_COUNT = 100
    
    # 游戏会话配置
    MAX_PLAYERS_PER_SESSION = 8
    SESSION_TIMEOUT = 3600 * 4  # 4小时会话超时
    
    # ==================== 安全配置 ====================
    
    # 安全头配置
    SECURITY_HEADERS = {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block'
    }
    
    # CSRF保护配置 (如果需要)
    WTF_CSRF_ENABLED = False  # API模式下通常关闭
    WTF_CSRF_TIME_LIMIT = None
    
    # ==================== 性能配置 ====================
    
    # 响应压缩
    COMPRESS_MIMETYPES = [
        'text/html', 'text/css', 'text/xml',
        'application/json', 'application/javascript'
    ]
    
    # 缓存配置
    SEND_FILE_MAX_AGE_DEFAULT = timedelta(hours=12)
    
    # ==================== 统计功能方法 ====================
    
    @staticmethod
    def init_app(app):
        """初始化应用程序配置"""
        # 创建必要的目录
        os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
        os.makedirs(os.path.dirname(Config.LOG_FILE), exist_ok=True)
        os.makedirs(Config.STATIC_FOLDER, exist_ok=True)
        
        # 设置安全头
        @app.after_request
        def set_security_headers(response):
            for header, value in Config.SECURITY_HEADERS.items():
                response.headers[header] = value
            return response
        
        # 设置JSON编码
        app.json.ensure_ascii = False

class DevelopmentConfig(Config):
    """开发环境配置"""
    DEBUG = True
    LOG_LEVEL = 'DEBUG'
    
    # 开发环境cors更宽松
    CORS_ORIGINS = ['*']
    
    # 开发环境数据库
    SQLALCHEMY_DATABASE_URI = os.environ.get('DEV_DATABASE_URL') or \
        'sqlite:///' + os.path.join(os.path.abspath(os.path.dirname(__file__)), 'dev_coc_system.db')

class TestingConfig(Config):
    """测试环境配置"""
    TESTING = True
    WTF_CSRF_ENABLED = False
    
    # 测试数据库使用内存数据库
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    
    # 测试环境日志级别
    LOG_LEVEL = 'CRITICAL'

class ProductionConfig(Config):
    """生产环境配置"""
    DEBUG = False
    LOG_LEVEL = 'WARNING'
    
    # 生产环境安全配置
    WTF_CSRF_ENABLED = True
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    
    # 生产环境数据库
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
        'sqlite:///' + os.path.join(os.path.abspath(os.path.dirname(__file__)), 'prod_coc_system.db')
    
    # 生产环境CORS限制
    CORS_ORIGINS = [
        # 在这里添加生产环境允许的域名
        'https://yourdomain.com',
        'https://www.yourdomain.com'
    ]
    
    @classmethod
    def init_app(cls, app):
        """生产环境特殊初始化"""
        Config.init_app(app)
        
        # 生产环境日志配置
        import logging
        from logging.handlers import RotatingFileHandler
        
        if not app.debug:
            file_handler = RotatingFileHandler(
                cls.LOG_FILE,
                maxBytes=cls.LOG_MAX_SIZE,
                backupCount=cls.LOG_BACKUP_COUNT,
                encoding='utf-8'
            )
            file_handler.setFormatter(logging.Formatter(
                '%(asctime)s %(levelname)s %(name)s %(threadName)s : %(message)s'
            ))
            file_handler.setLevel(logging.INFO)
            app.logger.addHandler(file_handler)

# 配置字典
config = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}

# ==================== 配置工具函数 ====================

def get_config(config_name=None):
    """获取配置类"""
    config_name = config_name or os.environ.get('FLASK_CONFIG', 'default')
    return config[config_name]

def validate_config(config_obj):
    """验证配置完整性"""
    required_attrs = [
        'SECRET_KEY', 'SQLALCHEMY_DATABASE_URI', 
        'UPLOAD_FOLDER', 'STATIC_FOLDER'
    ]
    
    missing_attrs = []
    for attr in required_attrs:
        if not hasattr(config_obj, attr) or not getattr(config_obj, attr):
            missing_attrs.append(attr)
    
    if missing_attrs:
        raise ValueError(f"配置缺少必要属性: {', '.join(missing_attrs)}")
    
    return True

# ==================== 环境变量配置说明 ====================
"""
支持的环境变量:
- FLASK_CONFIG: 配置环境 (development/testing/production)
- FLASK_DEBUG: 调试模式 (True/False)
- SECRET_KEY: Flask密钥
- DATABASE_URL: 数据库连接URL
- LOG_LEVEL: 日志级别 (DEBUG/INFO/WARNING/ERROR/CRITICAL)

使用示例:
export FLASK_CONFIG=production
export FLASK_DEBUG=False
export SECRET_KEY=your-secret-key
export DATABASE_URL=sqlite:///path/to/database.db
export LOG_LEVEL=WARNING
"""