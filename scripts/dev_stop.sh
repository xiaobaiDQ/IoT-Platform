#!/bin/bash
# 停止开发环境所有服务

echo "⏹️  停止 IoT Platform 开发环境..."

# 停止后端
pkill -f "uvicorn app.main:app" && echo "✓ 后端已停止" || echo "  后端未运行"

# 停止前端
pkill -f "vite" && echo "✓ 前端已停止" || echo "  前端未运行"

echo "✅ 所有服务已停止"
