@echo off
chcp 65001 >nul
title COC跑团AI系统 - 启动器

echo.
echo =========================================
echo   COC跑团AI系统 - 快速启动器
echo =========================================
echo.

:: 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到Python，请先安装Python 3.7+
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [信息] Python版本:
python --version
echo.

:: 检查是否在项目目录中
if not exist "app.py" (
    echo [错误] 未找到app.py文件，请确保在正确的项目目录中运行此脚本
    pause
    exit /b 1
)

:: 检查并安装依赖
echo [信息] 检查Python依赖包...
pip show flask >nul 2>&1
if %errorlevel% neq 0 (
    echo [警告] 未检测到Flask，正在安装依赖包...
    pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo [错误] 依赖包安装失败，请手动运行: pip install -r requirements.txt
        pause
        exit /b 1
    )
    echo [完成] 依赖包安装完成
    echo.
)

:: 询问是否初始化数据库
if not exist "coc_system.db" (
    echo [询问] 未检测到数据库文件，是否初始化数据库？
    choice /c YN /m "初始化数据库 (Y/N)"
    if !errorlevel! equ 1 (
        echo [信息] 正在初始化数据库...
        python init_db.py init
        if %errorlevel% neq 0 (
            echo [错误] 数据库初始化失败
            pause
            exit /b 1
        )
        echo [完成] 数据库初始化完成
        echo.
    )
)

:: 启动服务器
echo [信息] 正在启动COC跑团AI系统...
echo [信息] 服务器将运行在: http://localhost:5000
echo [提示] 按 Ctrl+C 可停止服务器
echo.
echo ========================================
echo   服务器启动中，请稍候...
echo ========================================
echo.

:: 启动Python应用
python run.py

:: 服务器停止后的处理
echo.
echo ========================================
echo   服务器已停止
echo ========================================
echo.
pause