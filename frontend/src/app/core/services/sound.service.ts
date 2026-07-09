import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SoundService {
  private audio = new Audio();
  private welcomeaudio = new Audio();
  private goodbyeAudio = new Audio();
  
  constructor() {
    // Replace with your actual sound file path (stored in Django's static folder or Angular assets)
    this.audio.src = 'tap.wav'; 
    this.audio.load();
    this.welcomeaudio.src = 'welcome.mp3';
    this.welcomeaudio.load();
    this.goodbyeAudio.src = 'goodbye.mp3';
    this.goodbyeAudio.load();
  }

  playClickSound() {
    this.audio.currentTime = 0; // Reset so it can be played multiple times in rapid succession
    this.audio.play().catch(err => console.error('Audio play failed', err));
    console.log("now")
  }

  playWelcomeSound() {
    this.welcomeaudio.currentTime = 0;
    this.welcomeaudio.play().catch(err => console.error('Audio play failed', err));
  }

  playGoodbyeSound() {
    this.goodbyeAudio.currentTime = 0;
    this.goodbyeAudio.play().catch(err => console.error('Audio play failed', err));
  }

}
