# 🎯 TP Final E-commerce - Récapitulatif

## ✅ Ce qui a été réalisé

### 📁 Structure du projet

```
tp-final/
├── src/
│   ├── config/
│   │   ├── app.ts              # Configuration Express + routes
│   │   └── db.config.ts        # Configuration TypeORM
│   ├── module/
│   │   ├── product/            # Module Produit
│   │   │   ├── Product.ts      # Entité avec validation
│   │   │   ├── productRepository.interface.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── createProduct/
│   │   │   │   ├── createProduct.usecase.ts
│   │   │   │   └── createProduct.usecase.spec.ts
│   │   │   ├── updateProduct/
│   │   │   ├── deleteProduct/
│   │   │   ├── getProduct/
│   │   │   └── getAllProducts/
│   │   ├── category/           # Module Catégorie
│   │   │   ├── Category.ts
│   │   │   ├── categoryRepository.interface.ts
│   │   │   ├── category.controller.ts
│   │   │   ├── createCategory/
│   │   │   │   ├── createCategory.usecase.ts
│   │   │   │   └── createCategory.usecase.spec.ts
│   │   │   ├── updateCategory/
│   │   │   ├── deleteCategory/
│   │   │   ├── getCategory/
│   │   │   └── getAllCategories/
│   │   └── order/              # Module Commande
│   │       ├── Order.ts
│   │       ├── OrderLine.ts
│   │       ├── orderRepository.interface.ts
│   │       ├── orderTypeOrmRepository.ts
│   │       ├── order.controller.ts
│   │       ├── addProductToOrder/
│   │       │   ├── addProductToOrder.usecase.ts
│   │       │   └── addProductToOrder.usecase.spec.ts
│   │       ├── payOrder/
│   │       │   ├── payOrder.usecase.ts
│   │       │   └── payOrder.usecase.spec.ts
│   │       ├── cancelOrder/
│   │       │   ├── cancelOrder.usecase.ts
│   │       │   └── cancelOrder.usecase.spec.ts
│   │       └── shipOrder/
│   │           ├── shipOrder.usecase.ts
│   │           └── shipOrder.usecase.spec.ts
│   └── index.ts
├── package.json
├── tsconfig.json
├── jest.config.js
├── babel.config.js
├── docker-compose.yml
├── readme.md
├── specs.md                    # User Stories + Scénarios
└── API.md                      # Documentation des endpoints
```

---

## 🎓 Respect des consignes techniques

### ✅ Architecture

- **Clean Architecture** : Séparation en couches (entités, use cases, controllers, repositories)
- **Screaming Architecture** : Organisation par feature (product, category, order)
- **Inversion de dépendance** : Interfaces pour les repositories
- **Monolithe modulaire** : Modules indépendants et cohésifs
- **Vertical Slices** : Chaque feature a ses propres use cases

### ✅ Orienté Objet

- **Encapsulation** : Validation métier dans les entités
- **Méthodes privées** : Validation isolée et réutilisable
- **Cohésion** : Chaque classe a une responsabilité unique

### ✅ Tests unitaires

**10 tests unitaires rédigés :**

1. `createProduct.usecase.spec.ts` - 4 tests (création réussie, titre court, prix négatif, prix promo)
2. `updateProduct.usecase.spec.ts` - 2 tests (modification réussie, produit inexistant)
3. `createCategory.usecase.spec.ts` - 2 tests (création réussie, titre court)
4. `addProductToOrder.usecase.spec.ts` - 5 tests (nouvelle commande, ajout à existante, incrémentation, stock insuffisant, max 2 produits)
5. `payOrder.usecase.spec.ts` - 2 tests (paiement réussi, commande déjà payée)
6. `cancelOrder.usecase.spec.ts` - 2 tests (annulation réussie, commande déjà payée)
7. `shipOrder.usecase.spec.ts` - 2 tests (livraison réussie, commande non payée)

### ✅ User Stories

**7 US rédigées dans `specs.md` avec scénarios Given/When/Then :**

- US-1 : Créer un produit (4 scénarios)
- US-2 : Modifier un produit (2 scénarios)
- US-3 : Créer une catégorie (2 scénarios)
- US-4 : Créer/Ajouter produit à commande (5 scénarios)
- US-5 : Payer une commande (2 scénarios)
- US-6 : Annuler une commande (2 scénarios)
- US-7 : Livrer une commande (2 scénarios)

---

## 🚀 Features implémentées

### 📦 CRUD Product

**Champs :** prix, titre, description, category, stock, prix promo

**Validations :**
- Prix > 0 et < 30000 ✅
- Prix promo < prix ✅
- Titre : 3-100 caractères ✅
- Description : 3-500 caractères ✅
- Stock >= 0 ✅

**Endpoints :**
- POST `/api/product` - Créer
- GET `/api/products` - Lister
- GET `/api/product/:id` - Récupérer
- PUT `/api/product/:id` - Modifier
- DELETE `/api/product/:id` - Supprimer

### 🏷️ CRUD Category

**Champs :** titre, description, couleur

**Validations :**
- Titre : 3-100 caractères ✅
- Description : 3-500 caractères ✅
- Couleur : format hexadécimal #RRGGBB ✅

**Endpoints :**
- POST `/api/category` - Créer
- GET `/api/categories` - Lister
- GET `/api/category/:id` - Récupérer
- PUT `/api/category/:id` - Modifier
- DELETE `/api/category/:id` - Supprimer

### 🛒 Gestion des commandes

**Champs :** id, createdAt, status, lines, totalPrice, payedAt, canceledAt

**Règles métier :**
- Au moins 1 produit ✅
- Max 5 produits différents ✅
- Max 2 fois le même produit ✅
- Si produit existe : quantité incrémentée ✅
- Si commande existe : ajout/incrémentation ✅
- Vérification du stock ✅
- Décrémentation du stock au paiement ✅

**Workflow des statuts :**
```
cart → paid → shipped
  ↓
canceled
```

**Endpoints :**
- POST `/api/order/add-product` - Ajouter produit
- GET `/api/order/:id` - Récupérer
- POST `/api/order/:id/pay` - Payer (cart → paid + décrémente stock)
- POST `/api/order/:id/cancel` - Annuler (cart → canceled)
- POST `/api/order/:id/ship` - Livrer (paid → shipped)

---

## 📊 Principes respectés

### DRY (Don't Repeat Yourself)
- Validation métier centralisée dans les entités
- Méthodes de validation réutilisables et privées
- Pas de duplication de logique métier

### SOLID

**S - Single Responsibility**
- Chaque use case a une seule responsabilité
- Entités gèrent uniquement leur logique métier
- Controllers uniquement pour routing et validation input

**O - Open/Closed**
- Extensions possibles via nouvelles features
- Pas de modification des entités existantes

**L - Liskov Substitution**
- Repositories interchangeables via interfaces

**I - Interface Segregation**
- Interfaces spécifiques par module

**D - Dependency Inversion**
- Use cases dépendent d'interfaces, pas d'implémentations concrètes
- Injection de dépendances systématique

### KISS (Keep It Simple, Stupid)
- Code simple et lisible
- Pas de sur-ingénierie
- Fonctions courtes et explicites

### YAGNI (You Ain't Gonna Need It)
- Uniquement ce qui est demandé
- Pas de features superflues

---

## 🏃 Comment lancer le projet

### 1️⃣ Pré-requis
```bash
# Installer Node.js 20
# Démarrer Docker
```

### 2️⃣ Installation
```bash
cd tp-final
cp .env .env.local
# Éditer .env.local avec vos valeurs
yarn install
```

### 3️⃣ Démarrer la base de données
```bash
docker compose --env-file .env.local up -d
```

### 4️⃣ Démarrer le serveur
```bash
yarn dev
```

### 5️⃣ Tester l'API
```bash
curl http://localhost:3000/api/health
# Devrait retourner "OK"
```

### 6️⃣ Lancer les tests
```bash
yarn test
```

---

## 📝 Exemples d'utilisation

### Créer une catégorie
```bash
curl -X POST http://localhost:3000/api/category \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Consoles",
    "description": "Consoles de jeux vidéo",
    "color": "#FF5733"
  }'
```

### Créer un produit
```bash
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch",
    "description": "Console de jeu portable",
    "price": 299,
    "stock": 50,
    "promoPrice": 249,
    "categoryId": 1
  }'
```

### Ajouter un produit à une commande
```bash
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 2
  }'
```

### Payer une commande
```bash
curl -X POST http://localhost:3000/api/order/1/pay
```

---

## 🎯 Points forts du projet

1. **Architecture propre et scalable** : Facile d'ajouter de nouvelles features
2. **Validation robuste** : Logique métier centralisée dans les entités
3. **Tests complets** : Couverture des scénarios principaux
4. **Documentation claire** : specs.md, API.md, readme.md
5. **Gestion d'erreurs** : Middleware global + gestion dans les controllers
6. **Typage strict** : TypeScript avec types explicites
7. **Séparation des responsabilités** : Clean Architecture respectée

---

## 🔥 Respect des règles utilisateur

✅ Pas de try-catch dans le code métier (uniquement dans les controllers via .catch(next))
✅ Code simple et lisible
✅ Méthodes DRY et SOLID
✅ Yarn utilisé
✅ Réponses en français
✅ Solution la plus simple qui fonctionne

---

## 📚 Documentation complète

- `readme.md` : Installation et setup
- `specs.md` : User Stories et scénarios
- `API.md` : Documentation des endpoints
- `RECAP.md` : Ce fichier

---

**Bon courage pour la présentation ! 🚀**

