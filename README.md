# COC跑团AI系统

一个专为克苏鲁的呼唤(Call of Cthulhu)桌面角色扮演游戏设计的AI辅助系统，提供完整的游戏数据管理和前端资源服务。

## 功能特性

### 🎭 角色管理
- 完整的COC角色创建和编辑
- 属性、技能、装备管理
- 角色背景和故事记录
- 支持COC 7版规则

### 🎪 战役管理
- 战役创建和配置
- 守密人笔记和剧情管理
- 多种难度和规则设置
- 战役状态追踪

### 🎯 会话管理
- 游戏会话记录和管理
- 实时日志记录系统
- NPC和环境信息管理
- 会话状态和进度追踪

### 🛠 系统功能
- 轻量级SQLite数据库
- RESTful API设计
- 跨域资源共享(CORS)支持
- 响应式Web界面

## 技术栈

### 后端
- **Flask** - Python Web框架
- **SQLAlchemy** - ORM数据库操作
- **SQLite** - 轻量级数据库
- **Flask-CORS** - 跨域处理
- **Flask-Migrate** - 数据库版本管理

### 前端
- **原生JavaScript** - 无框架依赖
- **HTML5/CSS3** - 响应式设计
- **Fetch API** - 异步数据交互

## 快速开始

### 环境要求
- Python 3.7+
- 现代浏览器（Chrome、Firefox、Safari、Edge）

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd coc-ai-system
   ```

2. **安装依赖**
   ```bash
   pip install -r requirements.txt
   ```

3. **启动系统**
   ```bash
   python run.py
   ```

4. **访问系统**
   - 打开浏览器访问: http://localhost:5000
   - 系统会自动初始化数据库并创建示例数据

### 高级启动选项

```bash
# 指定端口和主机
python run.py --host 0.0.0.0 --port 8080

# 生产模式（关闭调试）
python run.py --no-debug

# 仅初始化数据库
python run.py --init-only

# 跳过依赖检查
python run.py --skip-deps
```

## 项目结构

```
coc-ai-system/
├── app.py                 # Flask主应用
├── models.py             # 数据模型定义
├── config.py             # 配置管理
├── init_db.py            # 数据库初始化
├── run.py                # 启动脚本
├── requirements.txt      # Python依赖
├── static/               # 前端资源
│   ├── index.html       # 主页面
│   ├── css/
│   │   └── main.css     # 样式文件
│   └── js/
│       ├── api.js       # API封装
│       ├── ui.js        # UI工具函数
│       ├── main.js      # 主应用逻辑
│       ├── characters.js # 角色管理
│       ├── campaigns.js  # 战役管理
│       └── sessions.js   # 会话管理
└── logs/                 # 日志目录
```

## API文档

### 健康检查
```http
GET /api/health
```

### 角色管理
```http
GET    /api/characters          # 获取角色列表
POST   /api/characters          # 创建角色
GET    /api/characters/{id}     # 获取角色详情
PUT    /api/characters/{id}     # 更新角色
DELETE /api/characters/{id}     # 删除角色
```

### 战役管理
```http
GET    /api/campaigns           # 获取战役列表
POST   /api/campaigns           # 创建战役
GET    /api/campaigns/{id}      # 获取战役详情
PUT    /api/campaigns/{id}      # 更新战役
DELETE /api/campaigns/{id}      # 删除战役
```

### 会话管理
```http
GET    /api/sessions            # 获取会话列表
POST   /api/sessions            # 创建会话
GET    /api/sessions/{id}       # 获取会话详情
PUT    /api/sessions/{id}       # 更新会话
DELETE /api/sessions/{id}       # 删除会话
```

### 游戏日志
```http
GET    /api/logs?session_id={id} # 获取会话日志
POST   /api/logs                # 创建日志记录
```

### 系统配置
```http
GET    /api/config              # 获取系统配置
POST   /api/config              # 更新系统配置
```

## 数据库管理

### 初始化数据库
```bash
python init_db.py init
```

### 重置数据库（清除所有数据）
```bash
python init_db.py reset
```

### 备份数据库
```bash
python init_db.py backup
```

### 查看数据统计
```bash
python init_db.py stats
```

## 配置说明

### 环境变量
- `FLASK_CONFIG` - 配置环境 (development/testing/production)
- `FLASK_DEBUG` - 调试模式 (True/False)
- `SECRET_KEY` - Flask密钥
- `DATABASE_URL` - 数据库连接URL
- `LOG_LEVEL` - 日志级别

### 配置文件
主要配置在 `config.py` 中管理，支持开发、测试、生产三种环境配置。

## 开发指南

### 代码规范
- 所有代码必须包含中文注释
- 遵循PEP 8代码风格
- 函数和类需要完整的文档字符串
- API接口需要适当的错误处理

### 数据库模型
- `Character` - 角色模型
- `Campaign` - 战役模型  
- `Session` - 会话模型
- `GameLog` - 游戏日志模型
- `Config` - 系统配置模型

### 前端架构
- 模块化JavaScript设计
- 无框架依赖，使用原生API
- 响应式CSS设计
- RESTful API交互

## 部署说明

### 开发环境部署
使用Flask内置服务器，支持热重载和调试。

### 生产环境部署
推荐使用以下方案：
- **WSGI服务器**: Gunicorn 或 uWSGI
- **反向代理**: Nginx
- **进程管理**: systemd 或 supervisor
- **数据库**: 可升级为PostgreSQL或MySQL

### Docker部署
```dockerfile
# 示例Dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "run.py", "--host", "0.0.0.0"]
```

## 故障排除

### 常见问题

1. **端口被占用**
   ```bash
   # 更换端口
   python run.py --port 5001
   ```

2. **数据库文件权限问题**
   ```bash
   # 检查文件权限
   ls -la *.db
   chmod 664 coc_system.db
   ```

3. **依赖包安装失败**
   ```bash
   # 升级pip
   pip install --upgrade pip
   # 使用国内镜像
   pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple/
   ```

### 日志查看
系统日志保存在 `coc_system.log` 文件中，可以通过以下方式查看：
```bash
tail -f coc_system.log
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 更新日志

### v1.0.0 (2025-08-03)
- ✨ 初始版本发布
- 🎭 实现角色管理功能
- 🎪 实现战役管理功能
- 🎯 实现会话管理功能
- 🛠 完整的API接口
- 📱 响应式Web界面

## 支持

如果您在使用过程中遇到问题，可以通过以下方式获取支持：
- 提交 Issue
- 查看文档
- 联系开发团队

---

**COC跑团AI系统** - 让克苏鲁神话的恐怖触手延伸到数字世界 🐙