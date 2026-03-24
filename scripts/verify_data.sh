#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')

TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

echo "=== Latest Data (device 1) ==="
curl -s http://localhost:8000/api/data/1/latest -H "$AUTH" | python3 -m json.tool

echo ""
echo "=== History Data (device 1, last 3) ==="
curl -s "http://localhost:8000/api/data/1?limit=3" -H "$AUTH" | python3 -m json.tool

echo ""
echo "=== Device Fields (device 1) ==="
curl -s http://localhost:8000/api/device-fields/1 -H "$AUTH" | python3 -m json.tool
