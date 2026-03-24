#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

echo "=== Users ==="
curl -s http://localhost:8000/api/users/ -H "$AUTH" | python3 -m json.tool

echo ""
echo "=== All Devices ==="
curl -s http://localhost:8000/api/devices/ -H "$AUTH" | python3 -m json.tool
