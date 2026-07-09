import { Component, OnInit, inject, effect, ElementRef, ViewChild, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SoundService } from '../../core/services/sound.service';
import { CartService } from '../../core/services/cart.service';
import { ApiService } from '../../core/services/api.service';
import { DataService } from '../../core/services/interaction.service';
import { KioskStateService } from '../../core/services/kiosk_state.service';

@Component({
  selector: 'app-order_summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './order-summary.html',
  styleUrls: ['./order-summary.scss']
})
export class Order_summary implements OnInit {
  private readonly router = inject(Router);
  private readonly sound = inject(SoundService);
  private readonly apiService = inject(ApiService);
  private readonly interaction = inject(DataService);
  private readonly kioskState = inject(KioskStateService);
  @ViewChild('gridCol') gridCol!: ElementRef<HTMLDivElement>;
  cartService = inject(CartService);
  tableNumbers: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  constructor (){
    effect(() => {
      const payload = this.kioskState.currentVoiceCommand();
      if (!payload) return;
      const cmd = payload.command;

      if (cmd === 'go up')   { this.gridCol?.nativeElement.scrollBy({ top: -300, behavior: 'smooth' }); return; }
      if (cmd === 'go down') { this.gridCol?.nativeElement.scrollBy({ top:  300, behavior: 'smooth' }); return; }
      if (cmd === 'go back') { this.router.navigate(['/cart']); return; }

      if (cmd === 'complete') {
        untracked(() => this.completeOrder()); this.sound.playClickSound(); return;
      }
      if (cmd === 'cancel order' || cmd === 'cancel') {
        this.goToCart(); return;
      }
    });
  }

  ngOnInit(): void {
    this.filterOccupiedTables();
  }

  goToCart(): void {
    this.router.navigate(['/cart']);
    this.sound.playClickSound();
  }

  completeOrder(): void {
    if (this.tableNumbers.length === 0) return;
    this.apiService.createOrder({
      table_number: this.tableNumbers[0],
      status: 'preparing',
      interaction_mode: this.interaction.getData(),
      items: this.cartService.items().map(entry => ({
        menu_item: entry.item.id,
        quantity: entry.quantity
      }))
    }).subscribe({
      next: () => { this.cartService.clear(); this.router.navigate(['/order_placed']); },
      error: (err) => console.log(err),
    });
  }

  private filterOccupiedTables(): void {
    this.apiService.activeOrders().subscribe({
      next: (response) => {
        const occupied = new Set(response.map(o => o.table_number));
        this.tableNumbers = this.tableNumbers.filter(n => !occupied.has(n));
      },
      error: (err) => console.log(err)
    });
  }
}
