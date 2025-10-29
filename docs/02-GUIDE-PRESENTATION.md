# Guide de Présentation - Plan Structuré

## 🎯 Structure de présentation recommandée (15-20 min)

### 1. Introduction (2 min)

**Ce que je dis :**
> "Bonjour, je vais vous présenter mon projet de TP Final : une API e-commerce construite avec une Clean Architecture. Le projet gère 3 domaines principaux : les produits, les catégories et les commandes avec leur cycle de vie complet."

**Slide suggéré :**
```
API E-commerce
- Produits (CRUD + validations)
- Catégories (CRUD)
- Commandes (création, paiement, annulation, livraison)

Technologies : TypeScript, Express, TypeORM, PostgreSQL
Architecture : Clean Architecture + Vertical Slices
```

---

### 2. Démo rapide (3 min)

**Ordre de la démo :**

1. **Créer une catégorie**
```bash
POST /api/category
{
  "title": "Consoles",
  "description": "Consoles de jeux vidéo",
  "color": "#FF5733"
}
```

2. **Créer un produit**
```bash
POST /api/product
{
  "title": "Nintendo Switch",
  "description": "Console portable",
  "price": 299,
  "stock": 10,
  "categoryId": 1
}
```

3. **Ajouter à une commande**
```bash
POST /api/order/add-product
{
  "productId": 1,
  "quantity": 1
}
```

4. **Voir la commande**
```bash
GET /api/order/1
```

5. **Payer la commande**
```bash
POST /api/order/1/pay
```

6. **Vérifier le stock décrémenté**
```bash
GET /api/product/1
# stock passe de 10 à 9
```

**Ce que je montre :**
- ✅ Les validations qui fonctionnent
- ✅ Les messages d'erreur clairs
- ✅ Le workflow de statuts
- ✅ La décrémentation du stock

---

### 3. Architecture (5 min)

**A. Présenter la structure du projet**

```
src/
├── config/          → Configuration (app, DB)
└── module/          → Modules métier
    ├── product/     → Tout ce qui concerne les produits
    ├── category/    → Tout ce qui concerne les catégories
    └── order/       → Tout ce qui concerne les commandes
```

**Points clés à expliquer :**
- "Chaque module est **indépendant**"
- "On voit immédiatement les **features** du projet (Screaming Architecture)"
- "Facile d'ajouter un nouveau module sans toucher aux autres"

---

**B. Zoomer sur un module (Product)**

```
product/
├── Product.ts                    → Entité avec validation métier
├── productRepository.interface.ts → Interface pour l'inversion de dépendance
├── product.controller.ts          → Routes HTTP
├── createProduct/
│   ├── createProduct.usecase.ts
│   └── createProduct.usecase.spec.ts
├── updateProduct/
└── ...
```

**Points clés :**
- "Vertical Slice : toute la logique de **création** est dans `createProduct/`"
- "Les **tests** sont à côté du code"
- "L'**interface** permet de changer d'implémentation facilement"

---

**C. Expliquer le flow d'une requête**

```
Controller (HTTP)
    ↓ valide les données
UseCase (logique métier)
    ↓ utilise
Repository Interface
    ↓ implémenté par
TypeORM Repository
    ↓ persiste dans
PostgreSQL
```

**Exemple avec création de produit :**

1. **Controller** reçoit la requête HTTP
2. **Controller** valide les champs requis
3. **Controller** instancie le use case avec le repository
4. **Use case** crée l'entité Product (validation métier)
5. **Use case** appelle `repository.save()`
6. **Repository** persiste en base
7. **Controller** renvoie la réponse JSON

---

### 4. Logique Métier (4 min)

**A. Validation dans les entités**

Montrer le code de `Product.ts` :
```typescript
constructor(title: string, price: number, ...) {
    this.validateTitle(title);    // Validation métier
    this.validatePrice(price);
    // ...
}

private validatePrice(price: number): void {
    if (price <= 0) {
        throw new Error("Le prix doit être supérieur à 0");
    }
    if (price >= 30000) {
        throw new Error("Le prix doit être inférieur à 30000");
    }
}
```

**Points clés :**
- "La validation est dans l'**entité**, pas dans le controller"
- "Impossible de créer un produit invalide"
- "Réutilisable pour création ET modification"

---

**B. Règles de gestion des commandes**

Montrer le code de `Order.ts` :
```typescript
public addLine(line: OrderLine): void {
    // Max 2 fois le même produit
    if (existingLine.quantity + line.quantity > 2) {
        throw new Error("Maximum 2 fois le même produit");
    }
    
    // Max 5 produits différents
    if (this.lines.length >= 5) {
        throw new Error("Maximum 5 produits différents");
    }
}
```

**Points clés :**
- "Les règles métier sont **encapsulées** dans l'entité"
- "Le use case ne peut pas violer ces règles"
- "Si on ajoute un nouveau use case, les règles restent valides"

---

**C. Workflow des statuts**

```
cart → paid → shipped
  ↓
canceled
```

Montrer que chaque transition est protégée :
```typescript
public pay(): void {
    if (this.status !== "cart") {
        throw new Error("La commande n'est pas en statut panier");
    }
    this.status = "paid";
}
```

---

### 5. Tests (3 min)

**Montrer un test simple :**

```typescript
test("Scénario 1: création réussie d'un produit", async () => {
    const productRepository = new FakeProductRepository();
    const useCase = new CreateProductUsecase(productRepository);

    const product = await useCase.execute({
        title: "Nintendo Switch",
        price: 299,
        stock: 50
    });

    expect(product).toBeDefined();
    expect(product.title).toBe("Nintendo Switch");
});
```

**Points clés :**
- "On utilise un **FakeRepository** (pas de vraie DB)"
- "Tests rapides et isolés"
- "19 tests couvrent tous les scénarios métier importants"

**Lancer les tests en live :**
```bash
yarn test:once
```

Montrer :
- ✅ 7 suites passées
- ✅ 19 tests passés
- ⏱️ 0.4s d'exécution

---

### 6. Principes SOLID (2 min)

**Expliquer rapidement avec exemples concrets :**

**S - Single Responsibility**
> "Chaque classe a une seule responsabilité :
> - Product → validation métier
> - CreateProductUsecase → création
> - ProductController → routing HTTP"

**O - Open/Closed**
> "On peut ajouter de nouveaux use cases sans modifier l'existant"

**L - Liskov Substitution**
> "Tous les repositories implémentent la même interface"

**I - Interface Segregation**
> "Chaque module a son interface spécifique"

**D - Dependency Inversion**
> "Les use cases dépendent d'interfaces, pas d'implémentations"

Montrer l'exemple :
```typescript
// Use case dépend d'une interface ✅
constructor(private readonly productRepository: ProductRepository) {}

// Pas d'une implémentation TypeORM ❌
constructor(private readonly typeOrmRepo: TypeORMRepository) {}
```

---

### 7. Points forts du projet (1 min)

**Résumé rapide :**

✅ **Architecture propre et scalable**
- Facile d'ajouter de nouvelles features
- Modules indépendants

✅ **Logique métier robuste**
- Validations dans les entités
- Règles de gestion encapsulées

✅ **Tests complets**
- 19 tests unitaires
- Couverture des scénarios importants

✅ **Code maintenable**
- Principes SOLID respectés
- Code simple et lisible

✅ **Documentation complète**
- User Stories avec Given/When/Then
- API documentée
- Exemples de requêtes

---

### 8. Questions probables et réponses (backup)

**Q : Pourquoi pas de try-catch partout ?**
> "Pour garder le code simple. La gestion d'erreur est centralisée dans un middleware Express. Les erreurs métier remontent naturellement."

**Q : Pourquoi TypeORM et pas Prisma ?**
> "TypeORM s'intègre bien avec les décorateurs TypeScript et le pattern Repository. Prisma aurait pu fonctionner aussi, mais TypeORM est plus flexible pour une Clean Architecture."

**Q : Comment feriez-vous évoluer vers des microservices ?**
> "Chaque module pourrait devenir un service indépendant. La logique métier ne change pas, on ajoute juste une couche de communication HTTP/gRPC."

**Q : Que manque-t-il pour la production ?**
> - Authentification/Autorisation
> - Logs structurés
> - Monitoring (métriques, alertes)
> - Rate limiting
> - Tests E2E
> - CI/CD
> - Variables d'environnement sécurisées
> - Gestion des migrations DB

---

## 💡 Conseils pour la présentation

### À faire ✅
- Démarrer avec une **démo** (montrer que ça marche)
- Parler des **choix d'architecture** et les justifier
- Montrer du **code** (entité, use case, test)
- Lancer les **tests en live**
- Avoir un **flow** : démo → archi → code → tests

### À éviter ❌
- Ne pas passer 10 min sur la config Docker
- Ne pas lire le code ligne par ligne
- Ne pas entrer dans les détails de TypeORM
- Ne pas supposer que tout le monde connaît SOLID

### Gestion du temps
- **Démo** : la plus courte possible, juste montrer que ça marche
- **Architecture** : le plus important, prendre le temps
- **Code** : montrer 2-3 exemples clés, pas tout
- **Tests** : montrer qu'ils passent, expliquer la stratégie

---

## 🎬 Script de démo (à répéter)

```bash
# Terminal 1 : Démarrer l'API
cd tp-final
docker compose --env-file .env.local up -d
yarn dev

# Terminal 2 : Tester avec curl ou Postman
# 1. Health check
curl http://localhost:3000/api/health

# 2. Créer catégorie
curl -X POST http://localhost:3000/api/category \
  -H "Content-Type: application/json" \
  -d '{"title":"Consoles","description":"Consoles de jeux","color":"#FF5733"}'

# 3. Créer produit
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{"title":"Nintendo Switch","description":"Console portable","price":299,"stock":10,"categoryId":1}'

# 4. Créer commande
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":1}'

# 5. Voir commande
curl http://localhost:3000/api/order/1

# 6. Payer
curl -X POST http://localhost:3000/api/order/1/pay

# 7. Vérifier stock
curl http://localhost:3000/api/product/1
```

**Temps total de démo : 2-3 minutes maximum**

