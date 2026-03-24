#!/bin/bash
# 在 WSL2 中启动 Docker daemon

echo "=== 启动 Docker Daemon ==="

# 检查是否已经运行
if sudo docker ps > /dev/null 2>&1; then
  echo "✅ Docker 已经在运行"
  sudo docker version --format 'Server: {{.Server.Version}}'
  exit 0
fi

# 启动 dockerd
echo "启动 dockerd..."
sudo nohup dockerd > /tmp/dockerd.log 2>&1 &
DOCKERD_PID=$!
echo "dockerd PID: $DOCKERD_PID"

# 等待启动（最多30秒）
echo "等待 Docker 就绪..."
for i in $(seq 1 30); do
  if sudo docker ps > /dev/null 2>&1; then
    echo "✅ Docker 已就绪 (${i}秒)"
    sudo docker version --format 'Client: {{.Client.Version}}  Server: {{.Server.Version}}'
    exit 0
  fi
  sleep 1
  printf "."
done

echo ""
echo "❌ Docker 启动超时，查看日志:"
tail -20 /tmp/dockerd.log
exit 1
