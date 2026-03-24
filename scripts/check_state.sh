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
echo "=== Devices ==="
curl -s http://localhost:8000/api/devices/ -H "$AUTH" | python3 -m json.tool

# Check xiaobai login
echo ""
echo "=== Xiaobai Login ==="
XLOGIN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"123456"}')
echo "$XLOGIN" | python3 -m json.tool

XTOKEN=$(echo "$XLOGIN" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('access_token','FAILED'))" 2>/dev/null || echo "FAILED")
if [ "$XTOKEN" != "FAILED" ]; then
  echo ""
  echo "=== Xiaobai's devices ==="
  DEVS=$(curl -s http://localhost:8000/api/devices/ -H "Authorization: Bearer $XTOKEN")
  echo "$DEVS" | python3 -m json.tool

  DEV_ID=$(echo "$DEVS" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d[0]['id'] if d else 'NONE')")
  echo ""
  echo "=== Fields for device $DEV_ID ==="
  curl -s "http://localhost:8000/api/device-fields/$DEV_ID" -H "Authorization: Bearer $XTOKEN" | python3 -m json.tool
fi
