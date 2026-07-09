import { Component, OnInit, inject, ChangeDetectorRef, effect } from '@angular/core';
import { Router } from '@angular/router';
import { NgbRatingModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { KioskStateService } from '../../core/services/kiosk_state.service';

@Component({
  selector: 'app-post-dine',
  standalone: true,
  imports: [CommonModule, NgbRatingModule],
  templateUrl: './post-dine.html',
  styleUrls: ['./post-dine.scss'],
})
export class PostDine implements OnInit {
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly kioskState = inject(KioskStateService);

  currentRate = 0;
  ratingSubmitted = false;
  orderCode = '';

  get orderNumber(): number { return parseInt(this.orderCode, 10) || 0; }

  constructor() {
    effect(() => {
      const payload = this.kioskState.currentVoiceCommand();
      if (!payload) return;
      const cmd = payload.command;

      if (cmd === 'submit rating') { this.submitRating(); return; }
      if (cmd === '5 stars') { this.currentRate = 5; this.cdr.detectChanges(); return; }
      if (cmd === '4 stars') { this.currentRate = 4; this.cdr.detectChanges(); return; }
      if (cmd === '3 stars') { this.currentRate = 3; this.cdr.detectChanges(); return; }
      if (cmd === '2 stars') { this.currentRate = 2; this.cdr.detectChanges(); return; }
      if (cmd === '1 star')  { this.currentRate = 1; this.cdr.detectChanges(); return; }
    });
  }

  ngOnInit(): void {
    this.kioskState.currentView.set('menu');
  }

  appendDigit(digit: string): void {
    if (this.orderCode.length >= 6) return;
    this.orderCode += digit;
  }

  backspace(): void {
    this.orderCode = this.orderCode.slice(0, -1);
  }

  submitRating(): void {
    if (this.currentRate === 0 || this.orderCode.length === 0) return;
    this.apiService.createReview({
      order: this.orderNumber,
      rating: this.currentRate,
      review_type: 'post_dine',
    }).subscribe({
      next: () => { this.ratingSubmitted = true; this.cdr.detectChanges(); },
      error: (err) => console.log(err),
    });
  }
}
