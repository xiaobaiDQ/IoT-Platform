#!/bin/bash
# 开发环境启动脚本 - 自动重载模式

echo "=== IoT Platform 开发环境启动 ==="
echo ""

# 检查后端虚拟环境
if [ ! -d "/home/xiaobai/IOT_PT/backend/.venv-linux" ]; then
  echo "❌ 后端虚拟环境不存在"
  exit 1
fi

# 检查前端依赖
if [ ! -d "/home/xiaobai/IOT_PT/frontend/node_modules" ]; then
  echo "❌ 前端依赖未安装，请先运行: cd frontend && npm install"
  exit 1
fi

# 启动后端（自动重载模式）
echo "🚀 启动后端 (auto-reload)..."
cd /home/xiaobai/IOT_PT/backend
source .venv-linux/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "   后端 PID: $BACKEND_PID"

# 等待后端启动
sleep 3

# 启动前端（HMR 热重载）
echo "🚀 启动前端 (HMR)..."
cd /home/xiaobai/IOT_PT/frontend
npm run dev &
FRONTEND_PID=$!
echo "   前端 PID: $FRONTEND_PID"

echo ""
echo "✅ 开发环境已启动"
echo ""
echo "📝 访问地址:"
echo "   前端: http://localhost:3000"
echo "   后端: http://localhost:8000"
echo "   API文档: http://localhost:8000/docs"
echo ""
echo "🔄 代码修改后会自动重载:"
echo "   - 前端: 保存即生效（Vite HMR）"
echo "   - 后端: 保存后自动重启（uvicorn --reload）"
echo ""
echo "⏹️  停止服务: Ctrl+C 或运行 scripts/dev_stop.sh"
echo ""

# 等待用户中断
wait
