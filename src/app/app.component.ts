import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { map, startWith } from 'rxjs';
import { Product, ProductService } from './product.service';
import { CartService } from './cart.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
  <header>
    <h1>🛍️ Catalogue</h1>
    <button class="cartbtn" (click)="open.set(true)">Panier <b>{{ cart.count() }}</b></button>
  </header>

  <main>
    <div class="bar">
      <div class="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input [formControl]="search" placeholder="Rechercher un produit…">
      </div>
      <select (change)="category.set($any($event.target).value)">
        @for (c of categories(); track c) { <option>{{ c }}</option> }
      </select>
    </div>

    <div class="grid">
      @for (p of filtered(); track p.id) {
        <article class="card">
          <div class="thumb"><img [src]="p.image" [alt]="p.name"></div>
          <h3>{{ p.name }}</h3>
          <span class="tag">{{ p.category }}</span>
          <span class="price">{{ fcfa(p.price) }}</span>
          <button class="btn" (click)="cart.add(p)">Ajouter au panier</button>
        </article>
      } @empty { <p class="empty">Aucun produit trouvé 🔍</p> }
    </div>

    <h2>Ajouter un produit</h2>
   <form [formGroup]="form" (ngSubmit)="submit(); fileInput.value = ''">
  <div>
    <input formControlName="name" placeholder="Nom">
    @if (form.controls.name.touched && form.controls.name.invalid) { <small class="err">Minimum 3 caractères</small> }
  </div>
  <div>
    <input type="number" formControlName="price" placeholder="Prix (FCFA)">
    @if (form.controls.price.touched && form.controls.price.invalid) { <small class="err">Prix supérieur à 0</small> }
  </div>
  <select formControlName="category">
    <option value="">Catégorie…</option>
    <option>Tech</option><option>Maison</option><option>Mode</option><option>Sport</option>
  </select>
 <div class="file-field">
  <label class="filebtn">
    📷 Choisir une image
    <input #fileInput type="file" accept="image/*" (change)="onFile($event)" hidden>
  </label>
</div>
  <button class="btn" [disabled]="form.invalid">Ajouter</button>
</form>
  </main>

  <aside [class.open]="open()">
    <button class="link" (click)="open.set(false)">Fermer ✕</button>
    @for (i of cart.items(); track i.id) {
      <div class="line">
        <span><img class="mini" [src]="i.image" [alt]="i.name"> {{ i.name }}</span>
        <span>
          <button (click)="cart.change(i.id, -1)">−</button> {{ i.qty }}
          <button (click)="cart.change(i.id, 1)">+</button>
        </span>
        <span>{{ fcfa(i.price * i.qty) }}</span>
      </div>
    } @empty { <p>Panier vide</p> }
    <p class="total">Total : {{ fcfa(cart.total()) }}</p>
    <button class="link" (click)="cart.clear()">Vider le panier</button>
  </aside>
  `,
})
export class AppComponent {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  cart = inject(CartService);

  open = signal(false);
  category = signal('Tous');

  // Formatage en francs CFA (ex. 25 000 FCFA)
  fcfa = (n: number) => n.toLocaleString('fr-FR') + ' FCFA';

  // Recherche simple : le champ filtre la liste à chaque frappe
  search = new FormControl('', { nonNullable: true });
  query = toSignal(
    this.search.valueChanges.pipe(
      startWith(''),
      map(v => v.trim().toLowerCase())),
    { initialValue: '' });

  categories = computed(() => ['Tous', ...new Set(this.productService.products().map(p => p.category))]);

  // Filtrage dynamique : se recalcule dès qu'un critère change
  filtered = computed(() => this.productService.products().filter(p =>
    p.name.toLowerCase().includes(this.query()) &&
    (this.category() === 'Tous' || p.category === this.category())));

  // Formulaire réactif avec validateurs
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, Validators.min(1)]],
    category: ['', Validators.required],
  });

  imagePreview = signal('assets/default.png');

  onFile(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // On réduit l'image à 600 px max pour ne pas saturer le stockage
        const scale = Math.min(1, 600 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        this.imagePreview.set(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  submit() {
    const v = this.form.getRawValue();
    this.productService.add({ ...v, image: this.imagePreview() });
    this.form.reset();
    this.imagePreview.set('assets/default.png');
  }
}
