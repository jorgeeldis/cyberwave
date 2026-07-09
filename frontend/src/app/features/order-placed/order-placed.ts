import { Component, OnInit, inject, ChangeDetectorRef, effect } from '@angular/core';
import { NgbRatingModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { KioskStateService } from '../../core/services/kiosk_state.service';
import { SoundService } from '../../core/services/sound.service';

@Component({
  selector: 'app-order_placed',
  standalone: true,
  imports: [CommonModule, NgbRatingModule],
  templateUrl: './order-placed.html',
  styleUrls: ['./order-placed.scss']
})
export class Order_placed implements OnInit {
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly kioskState = inject(KioskStateService);
  private readonly soundService = inject(SoundService);

  currentRate = 0;
  ratingSubmitted = false;
  orderNumber = 0;
  tableNumber = 0;
  status = 'PREPARING';

  constructor (){
    effect(() => {
      const payload = this.kioskState.currentVoiceCommand();
      if (!payload) return;
      const cmd = payload.command;

      if (cmd === 'submit rating') {
        this.submitRating();  return;
      }
      if (cmd === '5 stars') { this.currentRate = 5; this.cdr.detectChanges(); return; }
      if (cmd === '4 stars') { this.currentRate = 4; this.cdr.detectChanges(); return; }
      if (cmd === '3 stars') { this.currentRate = 3; this.cdr.detectChanges(); return; }
      if (cmd === '2 stars') { this.currentRate = 2; this.cdr.detectChanges(); return; }
      if (cmd === '1 star')  { this.currentRate = 1; this.cdr.detectChanges(); return; }
    });
  }

  ngOnInit(): void {
    this.apiService.activeOrders().subscribe({
      next: (response) => {
        const lastOrder = response.at(-1);
        if (!lastOrder) return;
        this.orderNumber = lastOrder.id;
        this.tableNumber = lastOrder.table_number;
        this.status = lastOrder.status.toUpperCase();
        this.cdr.detectChanges();
      }
    });
    setTimeout(() => {
      this.soundService.playGoodbyeSound();
    }, 1000);
  }

  submitRating(): void {
    if (this.currentRate === 0) return;
    this.apiService.createReview({
      order: this.orderNumber,
      rating: this.currentRate,
      review_type: 'pre_dine',
    }).subscribe({
      next: () => { this.ratingSubmitted = true; this.cdr.detectChanges(); this.router.navigate(['/idle']); },
      error: (err) => console.log(err),
    });
  }
}
