#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - Flask主应用程序 (修复版本)
创建时间: 2025-08-03
功能: 提供COC游戏数据管理和前端资源服务
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
import os
import logging
from config import Config

# 创建Flask应用实例
app = Flask(__name__)
app.config.from_object(Config)

# 配置CORS - 支持跨域请求
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# 初始化数据库
db = SQLAlchemy(app)

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('coc_system.log', encoding='utf-8'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# ==================== 静态文件服务 ====================

@app.route('/')
def index():
    """主页路由 - 提供前端入口页面"""
    try:
        return send_from_directory('static', 'index.html')
    except FileNotFoundError:
        return jsonify({
            'status': 'error',
            'message': '前端资源未找到，请确保static目录存在'
        }), 404

@app.route('/static/<path:filename>')
def static_files(filename):
    """静态文件服务 - 提供前端资源文件"""
    try:
        return send_from_directory('static', filename)
    except FileNotFoundError:
        logger.warning(f"静态文件未找到: {filename}")
        return jsonify({
            'status': 'error',
            'message': f'文件未找到: {filename}'
        }), 404

# ==================== API接口 ====================

# 健康检查接口
@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({
        'status': 'success',
        'message': 'COC跑团AI系统运行正常',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    })

# ==================== 角色管理API ====================

@app.route('/api/characters', methods=['GET'])
def get_characters():
    """获取所有角色列表"""
    from models import Character
    try:
        characters = Character.query.all()
        return jsonify({
            'status': 'success',
            'data': [char.to_dict() for char in characters]
        })
    except Exception as e:
        logger.error(f"获取角色列表失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '获取角色列表失败'
        }), 500

@app.route('/api/characters', methods=['POST'])
def create_character():
    """创建新角色"""
    from models import Character
    try:
        data = request.get_json()
        
        # 验证必要字段
        required_fields = ['name', 'occupation', 'age']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'status': 'error',
                    'message': f'缺少必要字段: {field}'
                }), 400
        
        # 创建新角色
        character = Character(
            name=data['name'],
            occupation=data['occupation'],
            age=data['age'],
            background=data.get('background', ''),
            attributes=data.get('attributes', {}),
            skills=data.get('skills', {}),
            equipment=data.get('equipment', [])
        )
        
        db.session.add(character)
        db.session.commit()
        
        logger.info(f"创建角色成功: {character.name}")
        return jsonify({
            'status': 'success',
            'data': character.to_dict(),
            'message': '角色创建成功'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"创建角色失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '创建角色失败'
        }), 500

@app.route('/api/characters/<int:character_id>', methods=['GET'])
def get_character(character_id):
    """获取特定角色详情"""
    from models import Character
    try:
        character = Character.query.get_or_404(character_id)
        return jsonify({
            'status': 'success',
            'data': character.to_dict()
        })
    except Exception as e:
        logger.error(f"获取角色详情失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '角色不存在'
        }), 404

@app.route('/api/characters/<int:character_id>', methods=['PUT'])
def update_character(character_id):
    """更新角色信息"""
    from models import Character
    try:
        character = Character.query.get_or_404(character_id)
        data = request.get_json()
        
        # 更新角色属性
        if 'name' in data:
            character.name = data['name']
        if 'occupation' in data:
            character.occupation = data['occupation']
        if 'age' in data:
            character.age = data['age']
        if 'background' in data:
            character.background = data['background']
        if 'attributes' in data:
            character.attributes = data['attributes']
        if 'skills' in data:
            character.skills = data['skills']
        if 'equipment' in data:
            character.equipment = data['equipment']
        
        character.updated_at = datetime.now()
        db.session.commit()
        
        logger.info(f"更新角色成功: {character.name}")
        return jsonify({
            'status': 'success',
            'data': character.to_dict(),
            'message': '角色更新成功'
        })
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"更新角色失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '更新角色失败'
        }), 500

@app.route('/api/characters/<int:character_id>', methods=['DELETE'])
def delete_character(character_id):
    """删除角色"""
    from models import Character
    try:
        character = Character.query.get_or_404(character_id)
        character_name = character.name
        
        db.session.delete(character)
        db.session.commit()
        
        logger.info(f"删除角色成功: {character_name}")
        return jsonify({
            'status': 'success',
            'message': '角色删除成功'
        })
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"删除角色失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '删除角色失败'
        }), 500

# ==================== 战役管理API ====================

@app.route('/api/campaigns', methods=['GET'])
def get_campaigns():
    """获取所有战役列表"""
    from models import Campaign
    try:
        campaigns = Campaign.query.all()
        return jsonify({
            'status': 'success',
            'data': [campaign.to_dict() for campaign in campaigns]
        })
    except Exception as e:
        logger.error(f"获取战役列表失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '获取战役列表失败'
        }), 500

@app.route('/api/campaigns', methods=['POST'])
def create_campaign():
    """创建新战役"""
    from models import Campaign
    try:
        data = request.get_json()
        
        # 验证必要字段
        if 'title' not in data:
            return jsonify({
                'status': 'error',
                'message': '缺少必要字段: title'
            }), 400
        
        campaign = Campaign(
            title=data['title'],
            description=data.get('description', ''),
            gm_notes=data.get('gm_notes', ''),
            settings=data.get('settings', {})
        )
        
        db.session.add(campaign)
        db.session.commit()
        
        logger.info(f"创建战役成功: {campaign.title}")
        return jsonify({
            'status': 'success',
            'data': campaign.to_dict(),
            'message': '战役创建成功'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"创建战役失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '创建战役失败'
        }), 500

@app.route('/api/campaigns/<int:campaign_id>', methods=['GET'])
def get_campaign(campaign_id):
    """获取特定战役详情"""
    from models import Campaign
    try:
        campaign = Campaign.query.get_or_404(campaign_id)
        return jsonify({
            'status': 'success',
            'data': campaign.to_dict()
        })
    except Exception as e:
        logger.error(f"获取战役详情失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '战役不存在'
        }), 404

# ==================== 游戏会话API ====================

@app.route('/api/sessions', methods=['GET'])
def get_sessions():
    """获取游戏会话列表"""
    from models import Session
    try:
        campaign_id = request.args.get('campaign_id')
        if campaign_id:
            sessions = Session.query.filter_by(campaign_id=campaign_id).all()
        else:
            sessions = Session.query.all()
        
        return jsonify({
            'status': 'success',
            'data': [session.to_dict() for session in sessions]
        })
    except Exception as e:
        logger.error(f"获取会话列表失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '获取会话列表失败'
        }), 500

@app.route('/api/sessions', methods=['POST'])
def create_session():
    """创建新游戏会话"""
    from models import Session
    try:
        data = request.get_json()
        
        # 验证必要字段
        required_fields = ['campaign_id', 'title']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'status': 'error',
                    'message': f'缺少必要字段: {field}'
                }), 400
        
        session = Session(
            campaign_id=data['campaign_id'],
            title=data['title'],
            description=data.get('description', ''),
            status=data.get('status', 'planned')
        )
        
        db.session.add(session)
        db.session.commit()
        
        logger.info(f"创建会话成功: {session.title}")
        return jsonify({
            'status': 'success',
            'data': session.to_dict(),
            'message': '会话创建成功'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"创建会话失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '创建会话失败'
        }), 500

# ==================== 游戏日志API ====================

@app.route('/api/logs', methods=['GET'])
def get_game_logs():
    """获取游戏日志"""
    from models import GameLog
    try:
        session_id = request.args.get('session_id')
        if not session_id:
            return jsonify({
                'status': 'error',
                'message': '缺少session_id参数'
            }), 400
        
        logs = GameLog.query.filter_by(session_id=session_id).order_by(GameLog.created_at).all()
        return jsonify({
            'status': 'success',
            'data': [log.to_dict() for log in logs]
        })
    except Exception as e:
        logger.error(f"获取游戏日志失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '获取游戏日志失败'
        }), 500

@app.route('/api/logs', methods=['POST'])
def create_game_log():
    """创建游戏日志"""
    from models import GameLog
    try:
        data = request.get_json()
        
        # 验证必要字段
        required_fields = ['session_id', 'log_type', 'content']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'status': 'error',
                    'message': f'缺少必要字段: {field}'
                }), 400
        
        log = GameLog(
            session_id=data['session_id'],
            character_id=data.get('character_id'),
            log_type=data['log_type'],
            content=data['content'],
            extra_data=data.get('metadata', {})
        )
        
        db.session.add(log)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'data': log.to_dict(),
            'message': '日志创建成功'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"创建游戏日志失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '创建游戏日志失败'
        }), 500

# ==================== 系统配置API ====================

@app.route('/api/config', methods=['GET'])
def get_config():
    """获取系统配置"""
    from models import Config as ConfigModel
    try:
        configs = ConfigModel.query.all()
        config_dict = {}
        for config in configs:
            config_dict[config.key] = {
                'value': config.value,
                'description': config.description
            }
        
        return jsonify({
            'status': 'success',
            'data': config_dict
        })
    except Exception as e:
        logger.error(f"获取系统配置失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '获取系统配置失败'
        }), 500

@app.route('/api/config', methods=['POST'])
def update_config():
    """更新系统配置"""
    from models import Config as ConfigModel
    try:
        data = request.get_json()
        
        for key, value_data in data.items():
            config = ConfigModel.query.filter_by(key=key).first()
            if config:
                config.value = value_data.get('value', config.value)
                if 'description' in value_data:
                    config.description = value_data['description']
                config.updated_at = datetime.now()
            else:
                config = ConfigModel(
                    key=key,
                    value=value_data.get('value', ''),
                    description=value_data.get('description', '')
                )
                db.session.add(config)
        
        db.session.commit()
        
        logger.info("更新系统配置成功")
        return jsonify({
            'status': 'success',
            'message': '配置更新成功'
        })
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"更新系统配置失败: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': '更新配置失败'
        }), 500

# ==================== 错误处理 ====================

@app.errorhandler(404)
def not_found(error):
    """404错误处理"""
    return jsonify({
        'status': 'error',
        'message': '请求的资源不存在'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    """500错误处理"""
    db.session.rollback()
    logger.error(f"内部服务器错误: {str(error)}")
    return jsonify({
        'status': 'error',
        'message': '内部服务器错误'
    }), 500

@app.errorhandler(400)
def bad_request(error):
    """400错误处理"""
    return jsonify({
        'status': 'error',
        'message': '请求参数错误'
    }), 400

# ==================== 应用初始化 ====================

def init_default_configs():
    """初始化默认配置"""
    from models import Config as ConfigModel
    try:
        # 初始化默认配置
        default_configs = [
            {'key': 'system_name', 'value': 'COC跑团AI系统', 'description': '系统名称'},
            {'key': 'max_players', 'value': '8', 'description': '最大玩家数量'},
            {'key': 'auto_save', 'value': 'true', 'description': '自动保存功能'},
            {'key': 'log_level', 'value': 'INFO', 'description': '日志级别'}
        ]
        
        for config_data in default_configs:
            existing = ConfigModel.query.filter_by(key=config_data['key']).first()
            if not existing:
                config = ConfigModel(
                    key=config_data['key'],
                    value=config_data['value'],
                    description=config_data['description']
                )
                db.session.add(config)
        
        db.session.commit()
        logger.info("默认配置初始化完成")
        
    except Exception as e:
        logger.error(f"默认配置初始化失败: {str(e)}")
        db.session.rollback()

# 仅在直接运行时初始化
if __name__ == '__main__':
    # 应用上下文初始化
    with app.app_context():
        try:
            db.create_all()
            logger.info("数据库表创建完成")
            init_default_configs()
        except Exception as e:
            logger.error(f"应用初始化失败: {str(e)}")

# ==================== 主程序入口 ====================

if __name__ == '__main__':
    # 开发环境运行配置
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
        threaded=True
    )
    logger.info("COC跑团AI系统启动完成")