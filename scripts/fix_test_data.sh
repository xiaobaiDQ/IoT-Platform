#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# Delete junk field (id=10)
echo "=== Delete junk field ==="
curl -s -X DELETE http://localhost:8000/api/device-fields/10 -H "$AUTH" -w "\nHTTP %{http_code}\n"

# Rename device 7
echo "=== Rename device 7 ==="
curl -s -X PUT http://localhost:8000/api/devices/7 \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_name":"客厅传感器"}'
echo ""

# Add proper fields
echo "=== Add fields ==="
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":7,"field_name":"温度","field_key":"temp","unit":"°C"}'
echo ""
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":7,"field_name":"湿度","field_key":"hum","unit":"%"}'
echo ""

# Check for existing MQTT topic
echo "=== Add MQTT topic ==="
curl -s -X POST http://localhost:8000/api/mqtt/topics \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_id":7,"topic":"device/7/data","type":"subscribe"}' 2>/dev/null || true
echo ""

# Simulate some data
echo "=== Simulate data ==="
cd /home/xiaobai/IOT_PT
timeout 8 backend/.venv-linux/bin/python scripts/simulate_device.py --device-id 7 --broker 127.0.0.1 --port 1883 --interval 2 2>&1 || true

echo ""
echo "=== Verify ==="
curl -s http://localhost:8000/api/device-fields/7 -H "$AUTH" | python3 -m json.tool
echo ""
curl -s http://localhost:8000/api/data/7/latest -H "$AUTH" | python3 -m json.tool
