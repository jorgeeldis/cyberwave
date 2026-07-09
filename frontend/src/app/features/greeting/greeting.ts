import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SpeechService } from '../../core/services/speech.service';
import { SoundService } from '../../core/services/sound.service';
import { DataService } from '../../core/services/interaction.service';
import { KioskStateService, KioskView } from '../../core/services/kiosk_state.service';


@Component({
  selector: 'app-greeting',
  standalone: true,
  templateUrl: './greeting.html',
  styleUrls: ['./greeting.scss']
})
export class Greeting implements OnInit {
  private readonly router = inject(Router);
  currentView = signal<KioskView>('greeting');
  
  constructor(public speech: SpeechService, public sound: SoundService, public interaction: DataService, private kioskState: KioskStateService) {}

  ngOnInit(): void {
    this.voice()
    this.changeView()
  }

  changeView(): void {
    this.kioskState.currentView.set('greeting')
  }

  touch(): void {
    console.log('Touch button clicked!');
    this.router.navigate(['/menu']);
    this.sound.playClickSound()
    this.interaction.setData("touch")
  }

  speak(): void {
    console.log('Speak button clicked!');
    this.router.navigate(['/menu']);
    // Activate voice recognition
    this.sound.playClickSound()
    this.interaction.setData("speak")
  }

  voice(): void {
    setTimeout(() => {
    this.sound.playWelcomeSound();
  }, 1000)}
}