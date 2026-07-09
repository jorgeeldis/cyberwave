# MicroPython on XIAO ESP32S3
import requests
import json

def on_face_detected():
    requests.post(
        'http://192.168.1.x:8000/api/events/',
        headers={'Content-Type': 'application/json'},
        data=json.dumps({'event': 'presence', 'payload': {'confidence': 0.92}})
    )

def on_face_lost():
    requests.post(
        'http://192.168.1.x:8000/api/events/',
        data=json.dumps({'event': 'no_presence', 'payload': {}})
    )

