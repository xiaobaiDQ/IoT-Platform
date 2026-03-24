#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# Reassign device 5 to new xiaobai (user_id=4)
echo "=== Reassign device 5 to user 4 ==="
curl -s -X PUT http://localhost:8000/api/devices/5 \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"user_id":4}'
echo ""

# Verify
echo "=== Verify devices ==="
curl -s http://localhost:8000/api/devices/ -H "$AUTH" | python3 -m json.tool

# Test xiaobai can see device
echo ""
echo "=== Test xiaobai's view ==="
USER_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"123456"}')
USER_TOKEN=$(echo "$USER_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

curl -s http://localhost:8000/api/devices/ -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
echo ""
curl -s http://localhost:8000/api/device-fields/5 -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
echo ""
curl -s http://localhost:8000/api/data/5/latest -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
