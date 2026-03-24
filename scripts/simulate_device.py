"""
IoT Platform - MQTT Device Simulator
Simulates a multi-sensor device publishing JSON data to the MQTT broker.

Usage:
    pip install paho-mqtt
    python simulate_device.py --device-id 1 --broker localhost --port 1883
"""

import argparse
import json
import random
import time
import math
from datetime import datetime

import paho.mqtt.client as mqtt


def on_connect(client, userdata, flags, rc):
    if rc == 0:
        print(f"[OK] Connected to MQTT broker")
        device_id = userdata["device_id"]
        config_topic = f"device/{device_id}/config"
        client.subscribe(config_topic)
        print(f"[SUB] Subscribed to: {config_topic}")
    else:
        print(f"[ERR] Connection failed with code {rc}")


def on_message(client, userdata, msg):
    print(f"[MSG] {msg.topic}: {msg.payload.decode()}")


def main():
    parser = argparse.ArgumentParser(description="IoT Device Simulator")
    parser.add_argument("--device-id", type=int, default=1, help="Device ID")
    parser.add_argument("--broker", type=str, default="localhost", help="MQTT broker host")
    parser.add_argument("--port", type=int, default=1883, help="MQTT broker port")
    parser.add_argument("--interval", type=float, default=3.0, help="Publish interval (seconds)")
    parser.add_argument("--base-temp", type=float, default=25.0, help="Base temperature")
    parser.add_argument("--base-hum", type=float, default=60.0, help="Base humidity")
    args = parser.parse_args()

    client = mqtt.Client(
        client_id=f"simulator-device-{args.device_id}",
        userdata={"device_id": args.device_id},
    )
    client.on_connect = on_connect
    client.on_message = on_message

    print(f"Connecting to {args.broker}:{args.port} ...")
    client.connect(args.broker, args.port, 60)
    client.loop_start()

    topic = f"device/{args.device_id}/data"
    print(f"Publishing to: {topic} every {args.interval}s")
    print("Press Ctrl+C to stop\n")

    step = 0
    try:
        while True:
            # Simulate realistic sensor data with sine wave + noise
            temp = round(
                args.base_temp + 3 * math.sin(step * 0.1) + random.uniform(-0.5, 0.5),
                2,
            )
            hum = round(
                args.base_hum + 5 * math.cos(step * 0.08) + random.uniform(-1, 1),
                2,
            )

            payload = json.dumps({
                "temp": temp,
                "hum": hum,
            })

            client.publish(topic, payload, qos=1)
            print(f"[PUB] {datetime.now().strftime('%H:%M:%S')} | temp={temp}°C  hum={hum}%")

            step += 1
            time.sleep(args.interval)

    except KeyboardInterrupt:
        print("\nStopping simulator...")
    finally:
        client.loop_stop()
        client.disconnect()
        print("Disconnected.")


if __name__ == "__main__":
    main()
