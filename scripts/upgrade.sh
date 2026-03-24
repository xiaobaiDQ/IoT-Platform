#!/bin/bash
# IoT Platform Docker OTA Upgrade Script
# Usage: ./upgrade.sh [docker-compose-dir]

set -e

COMPOSE_DIR="${1:-.}"

echo "========================================="
echo "  IoT Platform - System Upgrade"
echo "========================================="

echo ""
echo "[1/3] Pulling latest images..."
docker-compose -f "$COMPOSE_DIR/docker-compose.yml" pull

echo ""
echo "[2/3] Stopping old containers..."
docker-compose -f "$COMPOSE_DIR/docker-compose.yml" down

echo ""
echo "[3/3] Starting new containers..."
docker-compose -f "$COMPOSE_DIR/docker-compose.yml" up -d

echo ""
echo "========================================="
echo "  Upgrade complete!"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "========================================="
