import { Injectable, computed, effect, signal } from '@angular/core';
import { Product } from './product.service';

export interface CartItem extends Product { qty: number; }

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>(JSON.parse(localStorage.getItem('cart') ?? '[]'));
  count = computed(() => this.items().reduce((s, i) => s + i.qty, 0));
  total = computed(() => this.items().reduce((s, i) => s + i.qty * i.price, 0));

  // Persistance : sauvegarde automatique à chaque changement
  constructor() {
    effect(() => localStorage.setItem('cart', JSON.stringify(this.items())));
  }

  add(p: Product) {
    this.items.update(l => l.find(i => i.id === p.id)
      ? l.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)
      : [...l, { ...p, qty: 1 }]);
  }

  change(id: number, delta: number) {
    this.items.update(l => l.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0));
  }

  clear() { this.items.set([]); }
}
