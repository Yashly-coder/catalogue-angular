# Catalogue Produits (Angular)

Application Angular de gestion de catalogue produits, thème violet et blanc, prix en FCFA.

## Fonctionnalités
- Recherche simple avec icône
- Filtrage dynamique par catégorie
- Formulaire d'ajout réactif avec validation (Reactive Forms)
- Panier d'achat persistant (localStorage)

## Technologies
Angular 19 (composants standalone, Signals), RxJS, TypeScript, SCSS.

## Installation
```bash
npm install
npm start
```
Puis ouvrir http://localhost:4200

## Build de production
```bash
npm run build
```
Le résultat est généré dans `dist/catalogue/browser`.

## Structure
```
src/
├── index.html
├── main.ts
├── styles.scss
└── app/
    ├── app.config.ts
    ├── app.component.ts
    ├── product.service.ts
    └── cart.service.ts
```
