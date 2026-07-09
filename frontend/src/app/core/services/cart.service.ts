// core/services/cart.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { MenuItem } from '../models/models';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>([]);

  total = computed(() =>
    this.items().reduce((sum, c) => sum + c.item.price * c.quantity, 0)
  );

  count = computed(() =>
    this.items().reduce((sum, c) => sum + c.quantity, 0)
  );

  add(item: MenuItem) {
    const current = this.items();
    const existing = current.find(c => c.item.id === item.id);
    if (existing) {
      this.items.set(current.map(c =>
        c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      this.items.set([...current, { item, quantity: 1 }]);
    }
  }

  remove(itemId: number) {
    this.items.set(this.items().filter(c => c.item.id !== itemId));
  }

  clear() {
    this.items.set([]);
  }

  updateQuantity(itemId: number, quantity: number) {
  if (quantity <= 0) {
    this.remove(itemId);
    return;
  }
  this.items.update(current =>
    current.map(c => c.item.id === itemId ? { ...c, quantity } : c)
  );
}
}