#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COC跑团AI系统 - 数据库初始化脚本
创建时间: 2025-08-03
功能: 初始化数据库表和默认数据
"""

from app import app, db
from models import Character, Campaign, Session, GameLog, Config
from datetime import datetime
import json

def init_database():
    """初始化数据库"""
    with app.app_context():
        print("开始初始化数据库...")
        
        # 删除所有表（如果存在）
        db.drop_all()
        print("删除旧数据库表完成")
        
        # 创建所有表
        db.create_all()
        print("创建数据库表完成")
        
        # 添加默认配置
        create_default_configs()
        
        # 添加示例数据（可选）
        create_sample_data()
        
        print("数据库初始化完成！")

def create_default_configs():
    """创建默认系统配置"""
    print("正在创建默认配置...")
    
    default_configs = [
        {
            'key': 'system_name',
            'value': 'COC跑团AI系统',
            'description': '系统名称'
        },
        {
            'key': 'system_version',
            'value': '1.0.0',
            'description': '系统版本'
        },
        {
            'key': 'max_players',
            'value': '8',
            'description': '每个会话最大玩家数量'
        },
        {
            'key': 'max_campaigns',
            'value': '100',
            'description': '最大战役数量'
        },
        {
            'key': 'auto_save_interval',
            'value': '300',
            'description': '自动保存间隔（秒）'
        },
        {
            'key': 'log_retention_days',
            'value': '30',
            'description': '游戏日志保留天数'
        },
        {
            'key': 'default_rule_system',
            'value': 'COC_7th',
            'description': '默认规则系统'
        },
        {
            'key': 'dice_animation',
            'value': 'true',
            'description': '启用骰子动画效果'
        },
        {
            'key': 'background_music',
            'value': 'true',
            'description': '启用背景音乐'
        },
        {
            'key': 'dark_theme',
            'value': 'false',
            'description': '启用深色主题'
        }
    ]
    
    for config_data in default_configs:
        config = Config(
            key=config_data['key'],
            value=config_data['value'],
            description=config_data['description']
        )
        db.session.add(config)
    
    db.session.commit()
    print(f"创建了 {len(default_configs)} 个默认配置")

def create_sample_data():
    """创建示例数据"""
    print("正在创建示例数据...")
    
    # 创建示例角色
    sample_characters = [
        {
            'name': '约翰·史密斯',
            'occupation': '私家侦探',
            'age': 35,
            'background': '一名经验丰富的私家侦探，专门处理超自然案件。',
            'attributes': {
                'STR': 65, 'DEX': 70, 'INT': 80, 'CON': 60,
                'APP': 50, 'POW': 75, 'SIZ': 60, 'EDU': 70,
                'HP': 12, 'MP': 15, 'SAN': 75
            },
            'skills': {
                '图书馆使用': 70,
                '聆听': 65,
                '侦查': 80,
                '心理学': 60,
                '手枪': 55,
                '格斗': 50
            },
            'equipment': ['手枪', '手电筒', '笔记本', '放大镜', '照相机']
        },
        {
            'name': '艾米丽·卡特',
            'occupation': '考古学家',
            'age': 28,
            'background': '年轻有为的考古学家，对古代文明充满好奇。',
            'attributes': {
                'STR': 45, 'DEX': 55, 'INT': 85, 'CON': 50,
                'APP': 70, 'POW': 70, 'SIZ': 45, 'EDU': 80,
                'HP': 10, 'MP': 14, 'SAN': 70
            },
            'skills': {
                '考古学': 80,
                '历史': 75,
                '图书馆使用': 70,
                '其他语言(拉丁语)': 65,
                '侦查': 60,
                '攀爬': 55
            },
            'equipment': ['考古工具', '古代文献', '照相机', '绳索', '手电筒']
        },
        {
            'name': '迈克尔·布朗',
            'occupation': '医生',
            'age': 42,
            'background': '执业多年的医生，见过许多无法解释的病例。',
            'attributes': {
                'STR': 55, 'DEX': 60, 'INT': 80, 'CON': 65,
                'APP': 60, 'POW': 65, 'SIZ': 65, 'EDU': 85,
                'HP': 13, 'MP': 13, 'SAN': 65
            },
            'skills': {
                '医学': 80,
                '生物学': 70,
                '药学': 65,
                '心理学': 60,
                '急救': 75,
                '聆听': 55
            },
            'equipment': ['医疗包', '手术刀', '药品', '听诊器', '医学文献']
        }
    ]
    
    for char_data in sample_characters:
        character = Character(
            name=char_data['name'],
            occupation=char_data['occupation'],
            age=char_data['age'],
            background=char_data['background'],
            attributes=char_data['attributes'],
            skills=char_data['skills'],
            equipment=char_data['equipment']
        )
        db.session.add(character)
    
    # 创建示例战役
    sample_campaign = Campaign(
        title='克苏鲁的呼唤',
        description='一个经典的克苏鲁神话背景战役，玩家们将调查一系列神秘事件。',
        gm_notes='这是一个新手友好的战役，注重角色扮演和氛围营造。',
        settings={
            'rule_system': 'COC_7th',
            'max_players': 4,
            'difficulty': 'normal',
            'sanity_loss_multiplier': 1.0,
            'auto_success_threshold': 95
        }
    )
    db.session.add(sample_campaign)
    db.session.commit()
    
    # 创建示例会话
    sample_session = Session(
        campaign_id=sample_campaign.id,
        title='第一章：神秘的开始',
        description='调查员们接到了一个神秘的委托...',
        session_data={
            'location': '波士顿',
            'time_period': '1920年代',
            'weather': '阴雨',
            'npcs': ['委托人约翰逊先生', '警察局长威廉斯']
        }
    )
    db.session.add(sample_session)
    db.session.commit()
    
    # 创建示例游戏日志
    sample_logs = [
        {
            'session_id': sample_session.id,
            'character_id': 1,  # 约翰·史密斯
            'log_type': 'chat',
            'content': '约翰查看了委托人提供的照片，注意到背景中的奇怪符号。',
            'metadata': {'action_type': 'investigation'}
        },
        {
            'session_id': sample_session.id,
            'character_id': 1,
            'log_type': 'dice_roll',
            'content': '约翰进行侦查检定',
            'metadata': {
                'skill': '侦查',
                'dice_type': 'd100',
                'result': 42,
                'target': 80,
                'success': True
            }
        },
        {
            'session_id': sample_session.id,
            'log_type': 'system',
            'content': '守密人：约翰成功注意到照片中的符号似曾相识...',
            'metadata': {'narrator': 'GM'}
        }
    ]
    
    for log_data in sample_logs:
        game_log = GameLog(
            session_id=log_data['session_id'],
            character_id=log_data.get('character_id'),
            log_type=log_data['log_type'],
            content=log_data['content'],
            metadata=log_data['metadata']
        )
        db.session.add(game_log)
    
    db.session.commit()
    print(f"创建了示例数据：{len(sample_characters)} 个角色，1 个战役，1 个会话，{len(sample_logs)} 条日志")

def reset_database():
    """重置数据库（危险操作）"""
    response = input("警告：此操作将删除所有数据！确定要继续吗？(yes/no): ")
    if response.lower() == 'yes':
        init_database()
        print("数据库重置完成！")
    else:
        print("操作已取消")

def backup_database():
    """备份数据库"""
    import shutil
    from datetime import datetime
    
    with app.app_context():
        db_path = app.config['SQLALCHEMY_DATABASE_URI'].replace('sqlite:///', '')
        if db_path.startswith('/'):
            db_path = db_path[1:]  # 移除开头的斜杠
        
        backup_name = f"coc_system_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.db"
        
        try:
            shutil.copy2(db_path, backup_name)
            print(f"数据库备份完成：{backup_name}")
        except FileNotFoundError:
            print("数据库文件不存在，无法备份")
        except Exception as e:
            print(f"备份失败：{str(e)}")

def show_stats():
    """显示数据库统计信息"""
    with app.app_context():
        character_count = Character.query.count()
        campaign_count = Campaign.query.count()
        session_count = Session.query.count()
        log_count = GameLog.query.count()
        config_count = Config.query.count()
        
        print("\n=== 数据库统计信息 ===")
        print(f"角色数量：{character_count}")
        print(f"战役数量：{campaign_count}")
        print(f"会话数量：{session_count}")
        print(f"日志数量：{log_count}")
        print(f"配置项目：{config_count}")
        print("=" * 25)

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == 'init':
            init_database()
        elif command == 'reset':
            reset_database()
        elif command == 'backup':
            backup_database()
        elif command == 'stats':
            show_stats()
        else:
            print("可用命令：init, reset, backup, stats")
    else:
        # 默认执行初始化
        init_database()