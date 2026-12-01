import { Injectable, signal } from '@angular/core';

export interface Product { id: number; name: string; price: number; category: string; image: string; }

const DEFAULTS: Product[] = [
  { id: 1, name: 'Casque Bluetooth', price: 10000, category: 'Tech', image: 'assets/casque.png' },
  { id: 2, name: 'Clavier mécanique', price: 15000, category: 'Tech', image: 'assets/clavier.png' },
  { id: 3, name: 'Lampe de bureau', price: 6000, category: 'Maison', image: 'assets/lampe.png' },
  { id: 4, name: 'Plante déco', price: 5000, category: 'Maison', image: 'assets/plante.png' },
  { id: 5, name: 'Sneakers', price: 8000, category: 'Mode', image: 'assets/sneakers.png' },
  { id: 6, name: 'Sac à dos', price: 9000, category: 'Mode', image: 'assets/sac.png' },
  { id: 7, name: 'Ballon de foot', price: 8500, category: 'Sport', image: 'assets/ballon.jpg' },
  { id: 8, name: 'Tapis de yoga', price: 9500, category: 'Sport', image: 'assets/tapis.png' },
  
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  products = signal<Product[]>(this.load());

  private load(): Product[] {
    try {
      const saved = localStorage.getItem('products_v2');
      return saved ? JSON.parse(saved) : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  }

  private save() {
    try {
      localStorage.setItem('products_v2', JSON.stringify(this.products()));
    } catch (e) {
      console.error('Sauvegarde impossible :', e);
    }
  }

  add(p: Omit<Product, 'id'>) {
    this.products.update(l => [{ ...p, id: Date.now() }, ...l]);
    this.save();
  }

  remove(id: number) {
    this.products.update(l => l.filter(p => p.id !== id));
    this.save();
  }
}