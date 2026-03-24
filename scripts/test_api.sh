#!/bin/bash
set -e

# Login and get token
echo "=== Login ==="
LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
echo "$LOGIN_RES"

TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# List devices
echo -e "\n=== Devices ==="
curl -s http://localhost:8000/api/devices/ -H "$AUTH"

# Get device fields for device 1 (if exists)
echo -e "\n=== Device Fields (device 1) ==="
curl -s http://localhost:8000/api/device-fields/1 -H "$AUTH"

# Add a field
echo -e "\n=== Add Field (temp) ==="
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":1,"field_name":"温度","field_key":"temp","unit":"°C"}'

echo -e "\n=== Add Field (hum) ==="
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":1,"field_name":"湿度","field_key":"hum","unit":"%"}'

# List fields again
echo -e "\n=== Device Fields After Add ==="
curl -s http://localhost:8000/api/device-fields/1 -H "$AUTH"

# Get latest data
echo -e "\n=== Latest Data (device 1) ==="
curl -s http://localhost:8000/api/data/1/latest -H "$AUTH"

echo ""
