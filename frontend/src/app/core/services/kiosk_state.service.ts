import { Injectable, signal } from '@angular/core';

export type KioskView = 'idle' | 'presence' | 'greeting' | 'menu' | 'cart';
export type isPresence = boolean
export type image = string

@Injectable({ providedIn: 'root' })
export class KioskStateService {

  currentView = signal<KioskView>('idle');
  currentPresence = signal<isPresence>(false);
  currentVoiceCommand = signal<{ command: string; ts: number } | null>(null);
  currentPayload = signal<image>('');

  private socket!: WebSocket;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN ||
        this.socket?.readyState === WebSocket.CONNECTING) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.socket = new WebSocket(`${protocol}//${window.location.host}/ws/kiosk/`);

    this.socket.onopen = () => {
      console.log('Kiosk WS connected');
      if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
    };

    this.socket.onclose = () => {
      console.log('Kiosk WS disconnected — reconnecting in 3s');
      this.reconnectTimer = setTimeout(() => this.connect(), 1000);
    };

    this.socket.onerror = (e) => console.error('Kiosk WS error', e);

    this.socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      this.handleEvent(data.event);
      this.currentPayload.set(data.payload);
      this.currentVoiceCommand.set({ command: data.payload, ts: Date.now() });
    };
  }

  handleEvent(event: string) {
    switch (event) {
      case 'presence':
        if (this.currentView() === 'idle') this.currentPresence.set(true);
        break;
      case 'voice_command':
        break;
      case 'no presence':
        break;
    }
  }

  send(event: string, payload: object = {}) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ event, payload }));
    }
  }
}
