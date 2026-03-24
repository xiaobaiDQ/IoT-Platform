#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# Create device for xiaobai (user_id=4)
echo "=== Create device ==="
DEV_RES=$(curl -s -X POST http://localhost:8000/api/devices/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_name":"客厅传感器","user_id":4}')
echo "$DEV_RES" | python3 -m json.tool
DEV_ID=$(echo "$DEV_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")

# Add fields
echo "=== Add fields ==="
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$DEV_ID,\"field_name\":\"温度\",\"field_key\":\"temp\",\"unit\":\"°C\"}"
echo ""
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$DEV_ID,\"field_name\":\"湿度\",\"field_key\":\"hum\",\"unit\":\"%\"}"
echo ""

# Add MQTT subscribe topic
echo "=== Add MQTT topic ==="
curl -s -X POST http://localhost:8000/api/mqtt/topics \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$DEV_ID,\"topic\":\"device/$DEV_ID/data\",\"type\":\"subscribe\"}"
echo ""

# Simulate some data
echo "=== Simulate data ==="
cd /home/xiaobai/IOT_PT
timeout 8 backend/.venv-linux/bin/python scripts/simulate_device.py --device-id $DEV_ID --broker 127.0.0.1 --port 1883 --interval 2 2>&1 || true

# Verify xiaobai can see it
echo ""
echo "=== Verify xiaobai login ==="
USER_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"xiaobai","password":"123456"}')
USER_TOKEN=$(echo "$USER_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

echo "Devices:"
curl -s http://localhost:8000/api/devices/ -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
echo "Fields:"
curl -s http://localhost:8000/api/device-fields/$DEV_ID -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
echo "Latest:"
curl -s http://localhost:8000/api/data/$DEV_ID/latest -H "Authorization: Bearer $USER_TOKEN" | python3 -m json.tool
