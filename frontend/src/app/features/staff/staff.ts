import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SoundService } from '../../core/services/sound.service';
import { MenuItem, Order } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './staff.html',
  styleUrls: ['./staff.scss']
})
export class Staff implements OnInit {
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly sound = inject(SoundService);

  showModal = signal(false);
  selectedOrderId = signal<number | null>(null);
  pendingStatus = signal<string | null>(null);

  selectedSection = signal<string>('Orders');
  currentSection = 'Orders';

  private allOrders = signal<Order[]>([]);
  private allItems = signal<MenuItem[]>([]);
  private tableOrders = signal<Order[]>([]);
  analytics = signal<any>(null);

  sections = ['Orders', 'Tables', 'Menu', 'Analytics'];
  tables = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  orders = computed(() => [...this.allOrders()].sort((a, b) => b.id - a.id));
  items = computed(() => this.allItems());

  peakSlots = computed(() => {
    const a = this.analytics();
    if (!a) return [];
    const slots = [
      { label: 'MORNING',   count: a.peak_hours.morning },
      { label: 'AFTERNOON', count: a.peak_hours.afternoon },
      { label: 'EVENING',   count: a.peak_hours.evening },
      { label: 'NIGHT',     count: a.peak_hours.night },
    ];
    const max = Math.max(...slots.map(s => s.count), 1);
    return slots.map(s => ({ ...s, pct: Math.round((s.count / max) * 100) }));
  });

  ngOnInit(): void {
    this.getOrders();
    this.getMenu();
    this.getActiveOrders();
    this.getAnalytics();
  }

  getOrder(tableId: number): Order | undefined {
    return this.tableOrders().find(order => order.table_number === tableId);
  }

  getReview(type: string) {
    return this.analytics()?.reviews?.find((r: any) => r.review_type === type);
  }

  getInteractionCount(mode: string): number {
    return this.analytics()?.interaction_choice?.find((c: any) => c.interaction_mode === mode)?.count ?? 0;
  }

  getInteractionPct(mode: string): number {
    const a = this.analytics();
    if (!a) return 0;
    const total = a.interaction_choice.reduce((s: number, c: any) => s + c.count, 0);
    return total ? Math.round((this.getInteractionCount(mode) / total) * 100) : 0;
  }

  sectionChosen(section: string): void {
    this.selectedSection.set(section);
    this.currentSection = section;
    this.sound.playClickSound();
  }

  goToMenu(): void {
    this.router.navigate(['/menu']);
    this.sound.playClickSound();
  }

  getOrders(): void {
    this.api.orders().subscribe({
      next: data => this.allOrders.set(data),
      error: err => console.error('Orders load failed', err)
    });
  }

  getAnalytics(): void {
    this.api.getAnalyticsOverview().subscribe({
      next: data => this.analytics.set(data),
      error: err => console.error('Analytics load failed', err)
    });
  }

  getMenu(): void {
    this.api.menu().subscribe({
      next: data => this.allItems.set(data),
      error: err => console.error('Menu load failed', err)
    });
  }

  getActiveOrders(): void {
    this.api.activeOrders().subscribe({
      next: response => this.tableOrders.set(response),
      error: err => console.error('Active orders load failed', err)
    });
  }

  openModal(orderId: number): void {
    this.selectedOrderId.set(orderId);
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.selectedOrderId.set(null);
    this.pendingStatus.set(null);
  }

  selectStatus(status: string): void { this.pendingStatus.set(status); }

  updateStatus(orderId: number, status: string): void {
    this.api.updateOrderStatus(orderId, status).subscribe({
      next: () => { this.getOrders(); this.getActiveOrders(); },
      error: err => console.error('Status update failed', err)
    });
  }

  applySettings(): void {
    const id = this.selectedOrderId();
    const status = this.pendingStatus();
    if (id === null || status === null) return;
    this.updateStatus(id, status);
    this.closeModal();
  }
}
