# COC跑团AI系统启动指南

## 🚀 快速启动

### Windows用户（推荐）
双击运行 `start.bat` 文件，系统将自动：
1. 检查Python环境
2. 安装依赖包
3. 初始化数据库
4. 启动服务器

### 手动启动
```bash
# 1. 安装依赖
pip install -r requirements.txt

# 2. 初始化数据库（首次运行）
python init_db.py init

# 3. 启动系统
python run.py
```

## 🌐 访问系统

启动成功后，在浏览器中访问：
- **主页**: http://localhost:5000
- **健康检查**: http://localhost:5000/api/health

## 📋 系统功能

### 1. 角色管理
- 创建、编辑、删除COC角色
- 管理角色属性、技能、装备
- 支持COC第7版规则

### 2. 战役管理
- 创建和管理游戏战役
- 配置战役规则和难度
- 守密人笔记管理

### 3. 会话管理
- 记录游戏会话
- 管理游戏日志
- 跟踪游戏进度

### 4. 系统设置
- 可配置的系统参数
- 数据导出功能
- 日志管理

## 🔧 技术信息

- **后端**: Flask + SQLAlchemy + SQLite
- **前端**: HTML5 + CSS3 + JavaScript (原生)
- **数据库**: SQLite (轻量级，无需额外安装)
- **端口**: 5000 (可在run.py中修改)

## ⚡ 高级选项

### 自定义端口和主机
```bash
python run.py --host 0.0.0.0 --port 8080
```

### 生产模式
```bash
python run.py --no-debug
```

### 数据库管理
```bash
# 查看数据统计
python init_db.py stats

# 备份数据库
python init_db.py backup

# 重置数据库（慎用）
python init_db.py reset
```

## 🐛 故障排除

### 1. 端口被占用
```bash
# 更换端口
python run.py --port 5001
```

### 2. 依赖安装失败
```bash
# 升级pip
pip install --upgrade pip

# 使用国内镜像
pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple/
```

### 3. 权限问题（Windows）
以管理员身份运行命令提示符或PowerShell

### 4. Python版本问题
确保使用Python 3.7或更高版本：
```bash
python --version
```

## 📞 支持

如遇问题，请检查：
1. `coc_system.log` 日志文件
2. 控制台错误输出
3. 浏览器开发者工具控制台

---

**祝您游戏愉快！🎲**