#!/bin/bash
set -e

echo "=== Test Admin Login ==="
ADMIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
echo "$ADMIN_RES" | python3 -m json.tool

echo ""
echo "=== Test User Login (xiaobai) ==="
USER_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"xiaobai123"}')
echo "$USER_RES" | python3 -m json.tool

USER_TOKEN=$(echo "$USER_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null || echo "FAILED")
if [ "$USER_TOKEN" = "FAILED" ]; then
  echo "Login failed - trying password 123456"
  USER_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"xiaobai","password":"123456"}')
  echo "$USER_RES" | python3 -m json.tool
  USER_TOKEN=$(echo "$USER_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])" 2>/dev/null || echo "FAILED")
fi

if [ "$USER_TOKEN" != "FAILED" ]; then
  echo ""
  echo "=== User's Devices ==="
  curl -s http://localhost:8000/api/devices/ -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool

  echo ""
  echo "=== User's Device 5 Fields ==="
  curl -s http://localhost:8000/api/device-fields/5 -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool

  echo ""
  echo "=== User's Device 5 Latest Data ==="
  curl -s http://localhost:8000/api/data/5/latest -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
fi
