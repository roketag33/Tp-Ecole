# Architecture Détaillée

## Vue d'ensemble

### Schéma global

```
┌─────────────────────────────────────────────────────────┐
│                     Client (Postman/Front)               │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP
                     ↓
┌─────────────────────────────────────────────────────────┐
│                    Express Application                   │
│  ┌───────────────────────────────────────────────────┐  │
│  │              Middleware (CORS, JSON)              │  │
│  └───────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────┐  │
│  │               Controllers (Routes)                 │  │
│  │  - product.controller.ts                          │  │
│  │  - category.controller.ts                         │  │
│  │  - order.controller.ts                            │  │
│  └───────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                    Use Cases (Business Logic)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Create       │  │ Update       │  │ Delete       │  │
│  │ Product      │  │ Product      │  │ Product      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│              Entities (Domain Models)                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Product    │  │  Category    │  │    Order     │  │
│  │  (validation)│  │  (validation)│  │ (validation) │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│          Repository Interfaces (Abstraction)             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ IProductRepo │  │ICategoryRepo │  │ IOrderRepo   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│       Repository Implementation (TypeORM)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │TypeORMProduct│  │TypeORMCateg  │  │TypeORMOrder  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                      PostgreSQL                          │
└─────────────────────────────────────────────────────────┘
```

---

## Clean Architecture - Les Couches

### 1. Couche Présentation (Controllers)

**Responsabilité :**
- Recevoir les requêtes HTTP
- Valider les données d'entrée (format, champs requis)
- Appeler les use cases
- Renvoyer les réponses HTTP

**Exemple : product.controller.ts**
```typescript
router.post('/product', async (req: Request, res: Response, next: any) => {
    // 1. Validation HTTP
    const { title, description, price, stock } = req.body;
    if (!title || !description || price === undefined) {
        return res.status(400).json({ message: "Champs manquants" });
    }

    // 2. Instanciation des dépendances
    const productRepository = AppDataSource.getRepository<Product>(Product);
    const createProductUseCase = new CreateProductUsecase(productRepository);

    // 3. Exécution du use case
    const product = await createProductUseCase.execute({
        title, description, price, stock
    }).catch(next);

    // 4. Réponse HTTP
    return res.status(201).json(product);
});
```

---

### 2. Couche Application (Use Cases)

**Responsabilité :**
- Orchestrer la logique métier
- Appeler les entités et repositories
- Ne connaît PAS Express, TypeORM ou PostgreSQL

**Exemple : CreateProductUsecase**
```typescript
export class CreateProductUsecase {
    private readonly productRepository: ProductRepository;

    constructor(productRepository: ProductRepository) {
        this.productRepository = productRepository;
    }

    async execute(dto: CreateProductDTO): Promise<Product> {
        // 1. Créer l'entité (validation métier incluse)
        const product = new Product(
            dto.title,
            dto.description,
            dto.price,
            dto.stock
        );

        // 2. Persister via le repository
        return await this.productRepository.save(product);
    }
}
```

**Points clés :**
- Dépend d'une **interface** (ProductRepository)
- Ne fait PAS de validation (c'est le rôle de l'entité)
- Orchestration simple et claire

---

### 3. Couche Domaine (Entities)

**Responsabilité :**
- Définir les règles métier
- Valider les données
- Encapsuler la logique métier

**Exemple : Product**
```typescript
export class Product {
    public id: number;
    public title: string;
    public price: number;

    constructor(title: string, price: number) {
        this.validateTitle(title);
        this.validatePrice(price);
        
        this.title = title;
        this.price = price;
    }

    public update(title: string, price: number): void {
        this.validateTitle(title);
        this.validatePrice(price);
        
        this.title = title;
        this.price = price;
    }

    private validateTitle(title: string): void {
        if (title.length < 3) {
            throw new Error("Le titre doit contenir au moins 3 caractères");
        }
    }

    private validatePrice(price: number): void {
        if (price <= 0) {
            throw new Error("Le prix doit être supérieur à 0");
        }
    }
}
```

**Points clés :**
- Validation PRIVÉE (encapsulation)
- Impossible de créer un produit invalide
- Méthodes publiques pour modifier (avec validation)

---

### 4. Couche Infrastructure (Repositories)

**Responsabilité :**
- Implémenter l'accès aux données
- Traduire entre le domaine et la DB

**Interface (abstraction) :**
```typescript
export interface ProductRepository {
    save(product: Product): Promise<Product>;
    findOneBy(criteria: Partial<Product>): Promise<Product | null>;
    findAll(): Promise<Product[]>;
    delete(id: number): Promise<void>;
}
```

**Implémentation TypeORM :**
```typescript
// TypeORM implémente déjà ProductRepository
const productRepository = AppDataSource.getRepository<Product>(Product);
```

**Implémentation custom (pour Order) :**
```typescript
export class OrderTypeOrmRepository implements OrderRepository {
    private readonly repository: Repository<Order>;

    constructor(repository: Repository<Order>) {
        this.repository = repository;
    }

    async findCartOrder(): Promise<Order | null> {
        return await this.repository.findOne({ 
            where: { status: 'cart' },
            relations: ['lines', 'lines.product']
        });
    }
}
```

---

## Patterns Utilisés

### 1. Repository Pattern

**But :** Abstraire l'accès aux données

```
Use Case  →  Interface  →  Implémentation
```

**Avantages :**
- Changement de DB facile
- Tests sans DB (FakeRepository)
- Logique métier indépendante de la persistance

---

### 2. Dependency Injection

**But :** Inverser les dépendances

**Mauvais (couplage fort) :**
```typescript
class CreateProductUsecase {
    async execute() {
        const repo = AppDataSource.getRepository(Product); // ❌ Couplage
    }
}
```

**Bon (injection) :**
```typescript
class CreateProductUsecase {
    constructor(private productRepository: ProductRepository) {} // ✅
}
```

**Injection dans le controller :**
```typescript
const productRepository = AppDataSource.getRepository<Product>(Product);
const useCase = new CreateProductUsecase(productRepository);
```

---

### 3. Vertical Slice Architecture

**But :** Organiser par feature, pas par couche technique

**Avant (horizontal) :**
```
controllers/
  - productController.ts
  - categoryController.ts
models/
  - Product.ts
  - Category.ts
services/
  - productService.ts
  - categoryService.ts
```

**Après (vertical) :**
```
product/
  ├── Product.ts
  ├── product.controller.ts
  ├── createProduct/
  │   └── createProduct.usecase.ts
  └── updateProduct/
      └── updateProduct.usecase.ts
```

**Avantage :** Tout ce qui concerne "product" est au même endroit

---

### 4. Screaming Architecture

**But :** L'architecture "crie" ce que fait l'application

```
module/
  ├── product/    ← "On gère des produits !"
  ├── category/   ← "On gère des catégories !"
  └── order/      ← "On gère des commandes !"
```

Pas besoin de lire le code pour comprendre le domaine métier.

---

## Flow d'une Requête Complète

### Exemple : Créer un produit

**1. Requête HTTP**
```http
POST /api/product
Content-Type: application/json

{
  "title": "Switch",
  "description": "Console",
  "price": 299,
  "stock": 10
}
```

**2. Controller (product.controller.ts)**
```typescript
router.post('/product', async (req, res, next) => {
    // Validation HTTP
    const { title, description, price, stock } = req.body;
    if (!title || !description) {
        return res.status(400).json({ message: "Champs manquants" });
    }

    // Instanciation
    const productRepository = AppDataSource.getRepository<Product>(Product);
    const useCase = new CreateProductUsecase(productRepository);

    // Exécution
    const product = await useCase.execute({ title, description, price, stock })
        .catch(next);

    return res.status(201).json(product);
});
```

**3. Use Case (createProduct.usecase.ts)**
```typescript
async execute(dto: CreateProductDTO): Promise<Product> {
    const product = new Product(dto.title, dto.description, dto.price, dto.stock);
    return await this.productRepository.save(product);
}
```

**4. Entity (Product.ts)**
```typescript
constructor(title: string, description: string, price: number, stock: number) {
    // Validation métier
    if (title.length < 3) {
        throw new Error("Le titre doit contenir au moins 3 caractères");
    }
    if (price <= 0) {
        throw new Error("Le prix doit être supérieur à 0");
    }
    
    this.title = title;
    this.price = price;
    // ...
}
```

**5. Repository (TypeORM)**
```typescript
await this.productRepository.save(product);
// TypeORM traduit en SQL INSERT
```

**6. Base de données (PostgreSQL)**
```sql
INSERT INTO product (title, description, price, stock)
VALUES ('Switch', 'Console', 299, 10)
RETURNING *;
```

**7. Réponse HTTP**
```json
{
  "id": 1,
  "title": "Switch",
  "description": "Console",
  "price": 299,
  "stock": 10
}
```

---

## Gestion des Erreurs

### Stratégie

```
Entité          → throw Error (validation métier)
    ↓
Use Case        → laisse remonter l'erreur
    ↓
Controller      → .catch(next)
    ↓
Middleware      → renvoie JSON avec message
```

### Middleware global (app.ts)

```typescript
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(400).json({ message: err.message });
});
```

### Exemple complet

**Entité lance une erreur :**
```typescript
if (price <= 0) {
    throw new Error("Le prix doit être supérieur à 0");
}
```

**Controller attrape et passe au middleware :**
```typescript
const product = await useCase.execute(dto).catch(next);
```

**Client reçoit :**
```json
{
  "message": "Le prix doit être supérieur à 0"
}
```

---

## Évolutivité de l'Architecture

### Ajouter une nouvelle feature

**Exemple : Ajouter la gestion des stocks**

1. Créer le module
```
module/
  └── inventory/
      ├── Inventory.ts
      ├── inventoryRepository.interface.ts
      ├── inventory.controller.ts
      └── checkStock/
          └── checkStock.usecase.ts
```

2. Aucune modification des autres modules nécessaire ✅

---

### Passer en microservices

**Monolithe actuel :**
```
API Express (port 3000)
├── module/product
├── module/category
└── module/order
```

**Microservices :**
```
API Gateway (port 3000)
    ↓
Product Service (port 3001)
Category Service (port 3002)
Order Service (port 3003)
```

**Ce qui change :**
- Communication par HTTP/gRPC
- Bases de données séparées

**Ce qui ne change PAS :**
- Use cases
- Entities
- Logique métier

---

## Résumé

### Pourquoi cette architecture ?

✅ **Séparation des responsabilités**
- Chaque couche a un rôle clair

✅ **Testabilité**
- Logique métier testable sans DB

✅ **Maintenabilité**
- Code organisé et prévisible

✅ **Évolutivité**
- Facile d'ajouter des features

✅ **Indépendance du framework**
- Logique métier indépendante d'Express

