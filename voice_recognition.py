# CYBERWAVE — Voice Recognition Service
# Copyright (c) 2025 Jorge Gonzalez (jorgeeldis)
# Personal and educational use only. Commercial use is prohibited. See LICENSE.

import requests
import speech_recognition as sr
import time
from difflib import get_close_matches

def match_command(heard: str) -> str | None:
    # Exact match first
    if heard in VOICE_COMMANDS:
        return heard
    
    # Fuzzy match — 0.6 threshold, adjust up/down as needed
    matches = get_close_matches(heard, VOICE_COMMANDS, n=1, cutoff=0.6)
    if matches:
        print(f"🔄 Fuzzy matched '{heard}' → '{matches[0]}'")
        return matches[0]
    
    return None

DJANGO_URL = 'http://localhost:8000/api/events/'
RESPEAKER_INDEX = 3

VOICE_COMMANDS = {
    # Navigation
    'burgers', 'extras', 'beverages', 'desserts', 'combos', 'promos',
    'go back', 'go up', 'go down',

    # Burgers
    'add neon classic burger', 'add cyberstack double', 'add quantum bacon melt',
    'add inferno ai burger', 'add glitched chicken burger',

    # extras
    'add hyper fries', 'add loaded neon fries', 'add onion rings', 'add plasma coleslaw',

    # beverages
    'add synth cola', 'add pixel lemonade', 'add cyber energy drink', 'add neon milkshake',

    # Desserts
    'add hologram sundae', 'add quantum brownie', 'add cyber donut stack', 'add synthwave cheesecake',

    # Combos
    'add cyber combo alpha', 'add glitch combo lite', 'add inferno combo pack',
    'add neon combo beta', 'add quantum combo x',

    # Promos
    'add cyber starter pack', 'add glitch hour deal', 'add holo weekend bundle',
    'add neon night promo', 'add quantum duo special',

    # Cart
    'go to cart', 'clear cart',
    'remove neon classic burger', 'remove cyberstack double', 'remove quantum bacon melt',
    'remove inferno ai burger', 'remove glitched chicken burger',
    'remove hyper fries', 'remove loaded neon fries', 'remove onion rings', 'remove plasma coleslaw',
    'remove synth cola', 'remove pixel lemonade', 'remove cyber energy drink', 'remove neon milkshake',
    'remove hologram sundae', 'remove quantum brownie', 'remove cyber donut stack', 'remove synthwave cheesecake',
    'remove cyber combo alpha', 'remove glitch combo lite', 'remove inferno combo pack',
    'remove neon combo beta', 'remove quantum combo x',
    'remove cyber starter pack', 'remove glitch hour deal', 'remove holo weekend bundle',
    'remove neon night promo', 'remove quantum duo special',

    # Checkout
    'continue to payment', 'confirm order', 'cancel order', 'proceed', 'complete', 'submit rating',

    # Confirmation
    'confirm', 'cancel',

    # Review
    '5 stars', '4 stars', '3 stars', '2 stars', '1 star'
}

def post_command(command: str) -> None:
    try:
        requests.post(
            DJANGO_URL,
            json={'event': 'voice_command', 'payload': command},
            timeout=3
        )
        print(f"✅ Sent: {command}")
    except requests.exceptions.ConnectionError:
        print("❌ Connection error — is Django running?")
    except requests.exceptions.Timeout:
        print("❌ Request timed out")
    except requests.exceptions.RequestException as e:
        print(f"❌ Request error: {e}")

def main():
    r = sr.Recognizer()
    r.energy_threshold = 300
    r.dynamic_energy_threshold = True

    with sr.Microphone(device_index=RESPEAKER_INDEX) as mic:
        print("🎙️ Calibrating for ambient noise...")
        r.adjust_for_ambient_noise(mic, duration=2)
        print("✅ Ready. Listening...")

        while True:
            try:
                print("\n🎤 Waiting for speech...")
                audio = r.listen(mic, timeout=None, phrase_time_limit=5)
                
                try:
                    command = r.recognize_google(audio).lower().strip()
                    print(f"🗣️ Heard: {command}")
                    matched = match_command(command)
                    if matched:
                        post_command(matched)
                    else:
                        print(f"⚠️ No match for: {command}")
                        
                except sr.UnknownValueError:
                    pass
                except sr.RequestError as e:
                    print(f"❌ Speech API error: {e}")
                    time.sleep(1)  # wait before retrying API

            except KeyboardInterrupt:
                print("\n👋 Exiting")
                break
            except Exception as e:
                print(f"❌ Unexpected error: {e}")
                time.sleep(0.5)
                continue

if __name__ == '__main__':
    main()