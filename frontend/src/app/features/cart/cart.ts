import { Component, OnInit, inject, effect, ElementRef, ViewChild, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SpeechService } from '../../core/services/speech.service';
import { SoundService } from '../../core/services/sound.service';
import { CartService } from '../../core/services/cart.service';
import { KioskStateService } from '../../core/services/kiosk_state.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.scss']
})
export class Cart implements OnInit {
  private readonly router = inject(Router);
  @ViewChild('gridCol') gridCol!: ElementRef<HTMLDivElement>;
  cartService = inject(CartService);
  private readonly kioskState = inject(KioskStateService);

  constructor(public speech: SpeechService, public sound: SoundService) {
    effect(() => {
      const payload = this.kioskState.currentVoiceCommand();
      if (!payload) return;
      const cmd = payload.command;

      if (cmd === 'go up')   { this.gridCol?.nativeElement.scrollBy({ top: -300, behavior: 'smooth' }); return; }
      if (cmd === 'go down') { this.gridCol?.nativeElement.scrollBy({ top:  300, behavior: 'smooth' }); return; }
      if (cmd === 'go back') { this.router.navigate(['/menu']); return; }
      if (cmd === 'clear cart') { this.cartService.clear(); return; }

      if (cmd.startsWith('add ')) {
        const name = cmd.slice(4);
        untracked(() => {
          const cartItem = this.cartService.items().find(c => c.item.name.toLowerCase() === name);
          if (cartItem) this.cartService.add(cartItem.item);
        });
        return;
      }

      if (cmd.startsWith('remove ')) {
        const name = cmd.slice(7);
        untracked(() => {
          const cartItem = this.cartService.items().find(c => c.item.name.toLowerCase() === name);
          if (cartItem) this.cartService.remove(cartItem.item.id);
        });
        return;
      }

      if (cmd === 'proceed') {
        this.router.navigate(['/order_summary']); this.sound.playClickSound(); return;
      }
      if (cmd === 'cancel order' || cmd === 'cancel') {
        this.cartService.clear(); this.router.navigate(['/boot']); return;
      }
    });
  }

  ngOnInit(): void {
    this.kioskState.currentView.set('cart');
  }

  goToMenu(): void {
    this.router.navigate(['/menu']);
    this.sound.playClickSound();
  }

  remove(item_id: number): void {
    this.cartService.remove(item_id);
  }

  goToOrder(): void {
    this.router.navigate(['/order_summary']);
    this.sound.playClickSound();
  }
}
