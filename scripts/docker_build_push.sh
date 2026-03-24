#!/bin/bash
set -e

# ════════════════════════════════════════════════
# 阿里云容器镜像仓库配置
# ════════════════════════════════════════════════
REGISTRY="crpi-txmb5n748iumrp6b.cn-beijing.personal.cr.aliyuncs.com"
USERNAME="aliyun6668290106"
NAMESPACE="iot_pt"
REPO="iot_pt"
VERSION="${1:-1.0.0}"

BACKEND_IMAGE="${REGISTRY}/${NAMESPACE}/${REPO}:backend-${VERSION}"
FRONTEND_IMAGE="${REGISTRY}/${NAMESPACE}/${REPO}:frontend-${VERSION}"

PROJECT_DIR="/home/xiaobai/IOT_PT"

# 解析参数
ACTION="${2:-all}"  # all | build | push | check

echo "============================================"
echo "  IoT Platform Docker 构建 & 推送工具"
echo "============================================"
echo ""
echo "  版本:   ${VERSION}"
echo "  仓库:   ${REGISTRY}"
echo "  操作:   ${ACTION}"
echo ""

# ──── DNS 检查 ────
check_dns() {
  echo "=== 检查 DNS 解析 ==="
  if nslookup ${REGISTRY} 223.5.5.5 2>&1 | grep -q "Address:.*[0-9]\." | head -1; then
    echo "✅ DNS 解析成功"
    return 0
  else
    echo "❌ DNS 尚未生效: ${REGISTRY}"
    echo "   仓库刚创建，DNS 通常需要 10分钟 ~ 24小时 生效"
    echo ""
    echo "   你可以稍后重试: bash $0 ${VERSION} push"
    return 1
  fi
}

# ──── 构建 ────
do_build() {
  echo "=== [1/2] 构建后端镜像 ==="
  cd "${PROJECT_DIR}/backend"
  sudo docker build -t iot-backend:${VERSION} .
  echo "✅ 后端镜像构建完成"
  echo ""

  echo "=== [2/2] 构建前端镜像 ==="
  cd "${PROJECT_DIR}/frontend"
  sudo docker build -t iot-frontend:${VERSION} .
  echo "✅ 前端镜像构建完成"
  echo ""

  echo "本地镜像:"
  sudo docker images --format '  {{.Repository}}:{{.Tag}}  ({{.Size}})' | grep iot
}

# ──── 推送 ────
do_push() {
  echo "=== [1/4] 检查 DNS ==="
  if ! nslookup ${REGISTRY} 223.5.5.5 2>&1 | grep -qE "Address:.*[0-9]+\.[0-9]+" ; then
    echo "❌ DNS 尚未生效: ${REGISTRY}"
    echo "   请稍后重试: sudo bash $0 ${VERSION} push"
    exit 1
  fi
  echo "✅ DNS 解析成功"
  echo ""

  echo "=== [2/4] 登录阿里云容器镜像仓库 ==="
  echo "请输入镜像仓库密码 (用户: ${USERNAME}):"
  sudo docker login --username=${USERNAME} ${REGISTRY}
  echo ""

  echo "=== [3/4] 打标签 ==="
  sudo docker tag iot-backend:${VERSION} ${BACKEND_IMAGE}
  sudo docker tag iot-frontend:${VERSION} ${FRONTEND_IMAGE}
  echo "  后端 → ${BACKEND_IMAGE}"
  echo "  前端 → ${FRONTEND_IMAGE}"
  echo ""

  echo "=== [4/4] 推送镜像 ==="
  echo "推送后端..."
  sudo docker push ${BACKEND_IMAGE}
  echo ""
  echo "推送前端..."
  sudo docker push ${FRONTEND_IMAGE}
  echo ""

  echo "============================================"
  echo "  ✅ 推送完成！"
  echo "============================================"
  echo ""
  echo "  拉取命令:"
  echo "    docker pull ${BACKEND_IMAGE}"
  echo "    docker pull ${FRONTEND_IMAGE}"
}

# ──── 执行 ────
case ${ACTION} in
  build)
    do_build
    ;;
  push)
    do_push
    ;;
  check)
    check_dns
    ;;
  all)
    do_build
    echo ""
    do_push
    ;;
  *)
    echo "用法: bash $0 [版本号] [操作]"
    echo ""
    echo "  版本号:  默认 1.0.0"
    echo "  操作:"
    echo "    all    - 构建 + 推送 (默认)"
    echo "    build  - 仅构建镜像"
    echo "    push   - 仅推送已构建的镜像"
    echo "    check  - 检查 DNS 是否生效"
    echo ""
    echo "  示例:"
    echo "    bash $0 1.0.0 build   # 只构建"
    echo "    bash $0 1.0.0 push    # 只推送"
    echo "    bash $0 1.0.0 check   # 检查DNS"
    echo "    bash $0 1.1.0 all     # 构建+推送 v1.1.0"
    ;;
esac
