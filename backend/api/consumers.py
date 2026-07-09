import json
from channels.generic.websocket import AsyncWebsocketConsumer

class KioskConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.channel_layer.group_add('kiosk', self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        await self.channel_layer.group_discard('kiosk', self.channel_name)

    async def device_event(self, event):
        await self.send(text_data=json.dumps({
            'event': event['event'],
            'payload': event['payload']
        }))