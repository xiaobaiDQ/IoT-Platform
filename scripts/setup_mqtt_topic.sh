#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')

TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

echo "=== Adding subscribe topic device/1/data ==="
curl -s -X POST http://localhost:8000/api/mqtt/topics \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":1,"topic":"device/1/data","type":"subscribe"}'
echo ""
