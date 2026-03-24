#!/bin/bash
set -e

LOGIN_RES=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}')
TOKEN=$(echo "$LOGIN_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
AUTH="Authorization: Bearer $TOKEN"

# Create a device for xiaobai (user_id=3)
echo "=== Create device for xiaobai ==="
curl -s -X POST http://localhost:8000/api/devices/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d '{"device_name":"客厅传感器","user_id":3}'
echo ""

# Get the new device id
echo "=== All Devices ==="
DEVICES=$(curl -s http://localhost:8000/api/devices/ -H "$AUTH")
echo "$DEVICES" | python3 -m json.tool

# Find the device we just created (last one)
NEW_ID=$(echo "$DEVICES" | python3 -c "import sys,json; devs=json.load(sys.stdin); print([d['id'] for d in devs if d['user_id']==3][-1])")
echo "New device ID for xiaobai: $NEW_ID"

# Add fields to that device
echo "=== Add fields ==="
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$NEW_ID,\"field_name\":\"温度\",\"field_key\":\"temp\",\"unit\":\"°C\"}"
echo ""
curl -s -X POST http://localhost:8000/api/device-fields/ \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$NEW_ID,\"field_name\":\"湿度\",\"field_key\":\"hum\",\"unit\":\"%\"}"
echo ""

# Add MQTT subscribe topic
echo "=== Add MQTT topic ==="
curl -s -X POST http://localhost:8000/api/mqtt/topics \
  -H "$AUTH" -H "Content-Type: application/json" \
  -d "{\"device_id\":$NEW_ID,\"topic\":\"device/$NEW_ID/data\",\"type\":\"subscribe\"}"
echo ""

echo "=== Done! Device $NEW_ID ready for xiaobai ==="
