# CYBERWAVE

A cyberpunk-themed self-service restaurant kiosk with AI presence detection, voice command support, and a touch interface. Built on a Raspberry Pi 5 with a Django/Channels backend, Angular 21 frontend, and a custom 3D-printed enclosure.

---

## How to Replicate CYBERWAVE

> Everything you need to rebuild this project from scratch. All software is open source, all hardware is off-the-shelf, and the enclosure is fully 3D printable.

---

### Repository

**GitHub:** `https://github.com/jorgeeldis/cyberwave`

> Clone the repo first — all configuration files, firmware, and setup scripts are included.

---

### Wiring & Connections

#### Raspberry Pi 5

| Port | Connected Device |
|------|-----------------|
| USB-A (top left) | reSpeaker XVF3800 |
| USB-A (top right) | USB Speaker |
| USB-A (bottom left) | XIAO ESP32C3 (via USB-C to USB-A cable) |
| DSI / USB-C Display | 7" Touchscreen |
| USB-C Power | Official Raspberry Pi 27W PSU |

> The Raspberry Pi 5 mounts directly to the rear of the 7" touchscreen via the standard mounting holes — no separate bracket needed.

#### XIAO Vision AI Camera → XIAO ESP32C3

| XIAO Vision AI | XIAO ESP32C3 |
|----------------|--------------|
| Grove Connector SDA | GPIO6 (SDA) |
| Grove Connector SCL | GPIO7 (SCL) |
| VCC | 3.3V |
| GND | GND |

> Connect via the Grove connector — no soldering required. The XIAO ESP32C3 connects to the Pi via USB-C for power and connects to the network over WiFi.
> Upload the Face Detection Model from SenseCraft: `https://sensecraft.seeed.cc/ai/view-model/60094-face-detection?tab=public&from=model-library`

#### reSpeaker XVF3800

Plug directly into any USB-A port on the Raspberry Pi. No GPIO wiring needed — it is a USB audio device. Firmware must be flashed on first boot (handled automatically by the udev rule in the repo).

---

### 3D Print Settings

#### Enclosure Body (Matte Black PLA)

| Setting | Value |
|---------|-------|
| Filament | Elegoo Matte Black PLA |
| Layer Height | 0.2mm |
| Infill | 20% |
| Infill Pattern | Grid |
| Supports | Yes — for screen cavity and camera slot |
| Print Orientation | Upright — front face down |
| Wall Loops | 4 |
| Top/Bottom Layers | 5 |
| Print Temp | 210°C |
| Bed Temp | 60°C |

#### Accent Pieces (Cyan Glow PETG)

| Setting | Value |
|---------|-------|
| Filament | Sunlu Cyan Glow-in-the-Dark PETG |
| Layer Height | 0.2mm |
| Infill | 15% |
| Infill Pattern | Grid |
| Supports | No |
| Print Orientation | Flat |
| Wall Loops | 3 |
| Top/Bottom Layers | 4 |
| Print Temp | 230°C |
| Bed Temp | 80°C |

> After printing accent pieces, charge with a UV flashlight for 2–3 minutes for maximum glow intensity.

---

### Getting Started — Step by Step

**1. Flash Raspberry Pi OS**

- Download Raspberry Pi Imager
- Flash Raspberry Pi OS (64-bit) to a microSD card
- Enable SSH and set hostname/password in Imager settings before flashing

**2. Clone the repository**

```bash
git clone https://github.com/jorgeeldis/cyberwave.git
cd cyberwave
```

**3. Install system dependencies**

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nodejs npm nginx python3-pip python3-venv portaudio19-dev
sudo npm install -g @angular/cli
```

**4. Install Python dependencies**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..
pip install -r voice_requirements.txt
```

**5. Configure environment variables**

```bash
cp backend/.env.example backend/.env
nano backend/.env   # set SECRET_KEY and other values
```

**6. Configure WiFi credentials for ESP32**

Open `ai_camera_arduino/ai_camera_arduino.ino` and update:

```cpp
const char* ssid     = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverName = "http://YOUR_PI_IP/api/events/";
```

**7. Flash ESP32 firmware**

- Open Arduino IDE
- Install the **Seeed SSCMA** library via Library Manager
- Select board: `XIAO_ESP32C3`
- Flash `ai_camera_arduino/ai_camera_arduino.ino`
- For setup help: `https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/`

**8. Flash reSpeaker firmware**

Plug in the reSpeaker — the udev rule handles flashing automatically on first connection. Wait 8 seconds for re-enumeration. Verify with:

```bash
arecord -l
# Should show: card X: Array [reSpeaker XVF3800 4-Mic Array]
```

Note the card index and update `RESPEAKER_INDEX` in `voice_recognition.py` if it differs from `3`.

**9. Run database migrations**

```bash
cd backend
source venv/bin/activate
python manage.py migrate
```

**10. Seed the menu**

```bash
python manage.py shell < scripts/seed_menu.py
```

**11. Build Angular frontend**

```bash
cd frontend
npm install
ng build --configuration production
```

**12. Configure nginx**

```bash
sudo cp config/cyberwave.nginx /etc/nginx/sites-available/cyberwave
sudo ln -s /etc/nginx/sites-available/cyberwave /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl restart nginx
```

**13. Enable autostart services**

```bash
sudo cp config/cyberpunk.service /etc/systemd/system/
sudo cp config/voice.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable cyberpunk.service voice.service
sudo cp config/kiosk.desktop /etc/xdg/autostart/
```

**14. Reboot**

```bash
sudo reboot
```

The system boots directly into Chromium kiosk mode, the Django backend starts automatically via systemd, and the voice recognition service activates once the reSpeaker is ready.

---

### Seeding Analytics (optional)

Generate realistic sample order and review data for the staff dashboard:

```bash
cd backend
source venv/bin/activate
python manage.py seed_analytics --days 35
```

---

### Default Staff PIN

The default staff dashboard PIN is `1234` — change it immediately via the Settings tab after first login.

---

### Troubleshooting

| Issue | Fix |
|-------|-----|
| reSpeaker not detected | Unplug and replug — udev rule reflashes automatically |
| Voice recognition not starting | `sudo systemctl status voice.service` — check logs |
| Frontend not loading | Verify nginx is running: `sudo systemctl status nginx` |
| Camera not detecting | Check ESP32 serial output in Arduino IDE |
| WebSocket not connecting | Confirm Daphne is running: `sudo systemctl status cyberpunk` |
| Audio not playing | Verify Chromium launched with `--autoplay-policy=no-user-gesture-required` |
| New build not picked up | Clear browser cache: `rm -rf ~/.cache/chromium/Default/Cache` |

---

### License

**Code** — [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — free to use, modify, and share with attribution. Commercial use is prohibited.

**Images & Sounds** — Assets in `frontend/public/` are sourced from Canva and Pixabay under their own licenses and are not covered by CC BY-NC 4.0. See [NOTICE](NOTICE) for details. If you fork this project, replace these assets with your own.

Copyright (c) 2026 Jorge Gonzalez (jorgeeldis)
