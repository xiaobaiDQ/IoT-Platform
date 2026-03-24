#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# Delete xiaobai (id=3) and recreate with known password
echo "=== Delete xiaobai ==="
curl -s -X DELETE http://localhost:8000/api/users/3 -H "$AUTH" -w "\nHTTP %{http_code}\n"

echo "=== Recreate xiaobai ==="
curl -s -X POST http://localhost:8000/api/users/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"123456","role":"user"}'
echo ""

echo "=== Test login ==="
curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"123456"}' | python3 -m json.tool
