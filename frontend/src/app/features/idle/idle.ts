import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SoundService } from '../../core/services/sound.service';
import { KioskStateService } from '../../core/services/kiosk_state.service';

@Component({
  selector: 'app-idle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './idle.html',
  styleUrls: ['./idle.scss']
})
export class Idle implements OnInit {
  private readonly router = inject(Router);
  private readonly kioskState = inject(KioskStateService);

  isAlreadyBeenPresence = false;
  imageSrc = signal<string>('');

  promoImages = ['promo1.png', 'promo2.png', 'promo3.png', 'promo4.png', 'promo5.png'];
  currentImage = signal('promo1.png');
  isGlitching = signal(false);
  isPresence = signal(false);

  constructor(public sound: SoundService) {
    effect(() => {
      if (this.kioskState.currentPresence()) {
        const payload = this.kioskState.currentPayload();
        console.log("payload:",payload)
        if (payload) {
          this.imageSrc.set(`data:image/jpeg;base64,${payload}`);
        }
        if (!this.isAlreadyBeenPresence) {
          this.isPresence.set(true);
        }
      }
    });
  }

  ngOnInit(): void {
    this.kioskState.currentView.set('idle');
    this.loopPromoImages();
  }

  closeModal(): void {
    this.isPresence.set(false);
    this.kioskState.currentPresence.set(false);
    this.isAlreadyBeenPresence = true;
  }

  goToMenu(): void {
    this.router.navigate(['/greeting']);
    this.sound.playClickSound();
  }

  nextImage(): void {
    let index = this.promoImages.indexOf(this.currentImage());
    index = (index + 1) % this.promoImages.length;
    this.currentImage.set(this.promoImages[index]);
  }

  previousImage(): void {
    let index = this.promoImages.indexOf(this.currentImage());
    index = (index - 1 + this.promoImages.length) % this.promoImages.length;
    this.currentImage.set(this.promoImages[index]);
  }

  loopPromoImages(): void {
    let index = 0;
    setInterval(() => {
      this.isGlitching.set(true);
      setTimeout(() => {
        index = (index + 1) % this.promoImages.length;
        this.currentImage.set(this.promoImages[index]);
      }, 220);
      setTimeout(() => this.isGlitching.set(false), 420);
    }, 4000);
  }
}
