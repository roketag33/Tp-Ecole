# Comparaisons et Alternatives

## Clean Architecture vs MVC Traditionnel

### MVC Traditionnel

```
controllers/
  - productController.ts
  - orderController.ts
models/
  - Product.ts
  - Order.ts
services/
  - productService.ts
  - orderService.ts
```

**Problèmes :**
- ❌ Logique métier dispersée
- ❌ Difficile de trouver une feature
- ❌ Couplage fort avec le framework
- ❌ Tests complexes (dépendances partout)

### Clean Architecture (Notre projet)

```
module/
  └── product/
      ├── Product.ts (entité)
      ├── createProduct/
      │   └── createProduct.usecase.ts
      ├── updateProduct/
      │   └── updateProduct.usecase.ts
      └── product.controller.ts
```

**Avantages :**
- ✅ Tout ce qui concerne "product" est ensemble
- ✅ Logique métier dans les entités
- ✅ Indépendant du framework
- ✅ Tests faciles avec des fakes

---

## TypeORM vs Prisma vs SQL brut

### TypeORM (Notre choix)

**Code exemple :**
```typescript
@Entity()
export class Product {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "varchar", length: 100 })
    title: string;
}

// Usage
const product = await productRepository.save(new Product(...));
```

**✅ Avantages :**
- Décorateurs TypeScript natifs
- Pattern Repository naturel
- Relations ORM faciles
- Migration automatique (dev)

**❌ Inconvénients :**
- Moins performant que du SQL brut
- Courbe d'apprentissage
- Bugs occasionnels

---

### Prisma

**Code exemple :**
```typescript
// schema.prisma
model Product {
  id    Int    @id @default(autoincrement())
  title String @db.VarChar(100)
}

// Usage
const product = await prisma.product.create({
  data: { title: "Switch" }
});
```

**✅ Avantages :**
- Type-safety excellent
- Migrations intégrées
- Plus moderne et actif
- Excellente DX

**❌ Inconvénients :**
- Moins flexible pour Clean Architecture
- Prisma Client génère du code
- Pas de décorateurs

**Pourquoi TypeORM pour ce projet ?**
> TypeORM s'intègre mieux avec les entités de la Clean Architecture. Les décorateurs permettent d'avoir validation métier ET mapping DB dans la même classe.

---

### SQL Brut

**Code exemple :**
```typescript
const result = await connection.query(
    'INSERT INTO product (title, price) VALUES ($1, $2) RETURNING *',
    ['Switch', 299]
);
```

**✅ Avantages :**
- Maximum de contrôle
- Meilleures performances
- Pas de layer ORM

**❌ Inconvénients :**
- Pas de type-safety
- Beaucoup de code boilerplate
- Risques d'injection SQL
- Migrations manuelles

---

## Monolithe Modulaire vs Microservices

### Monolithe Modulaire (Notre projet)

```
Une seule application
├── module/product
├── module/category
└── module/order
```

**✅ Avantages :**
- Simple à déployer (un seul serveur)
- Transactions faciles (une seule DB)
- Pas de latence réseau entre modules
- Moins de complexité opérationnelle

**❌ Inconvénients :**
- Scalabilité limitée (scale tout ou rien)
- Un bug peut crasher toute l'app
- Déploiement monolithique

**Quand utiliser ?**
> Pour des MVP, petites/moyennes applications, équipes < 10 personnes

---

### Microservices

```
Product Service    (port 3001)
Category Service   (port 3002)
Order Service      (port 3003)
```

**✅ Avantages :**
- Scalabilité indépendante par service
- Technos différentes possibles
- Équipes autonomes
- Déploiement indépendant

**❌ Inconvénients :**
- Complexité réseau (latence, retry, circuit breaker)
- Transactions distribuées complexes
- Debugging difficile
- Coût opérationnel élevé (orchestration, monitoring)

**Quand utiliser ?**
> Applications très grandes, équipes multiples, besoins de scalabilité différents

**Migration depuis notre projet :**
> Facile ! Chaque module pourrait devenir un service. La logique métier ne change pas.

---

## Repository Pattern vs Active Record

### Repository Pattern (Notre projet)

**Code :**
```typescript
interface ProductRepository {
    save(product: Product): Promise<Product>;
    findOneBy(criteria: Partial<Product>): Promise<Product | null>;
}

class CreateProductUsecase {
    constructor(private productRepository: ProductRepository) {}
    
    async execute(dto: CreateProductDTO) {
        const product = new Product(...);
        return await this.productRepository.save(product);
    }
}
```

**✅ Avantages :**
- Séparation domaine / persistance
- Testabilité (FakeRepository)
- Flexibilité (changer de DB)

**❌ Inconvénients :**
- Plus de code (interfaces)
- Un peu plus complexe

---

### Active Record

**Code :**
```typescript
class Product extends Model {
    title: string;
    price: number;

    static async create(data: any) {
        return await Product.insert(data); // DB dans le modèle
    }
}

// Usage direct
const product = await Product.create({ title: "Switch" });
```

**✅ Avantages :**
- Moins de code
- Plus simple
- Rapide à mettre en place

**❌ Inconvénients :**
- Couplage fort (modèle = DB)
- Tests difficiles (mock la DB)
- Logique métier mélangée avec persistance

**Quand utiliser Repository Pattern ?**
> Quand on veut une Clean Architecture, des tests faciles, et de la flexibilité

---

## Tests Unitaires vs Tests E2E

### Tests Unitaires (Notre projet - 19 tests)

**Code exemple :**
```typescript
test("création réussie", async () => {
    const fakeRepo = new FakeProductRepository();
    const useCase = new CreateProductUsecase(fakeRepo);
    
    const product = await useCase.execute({ title: "Switch", price: 299 });
    
    expect(product.title).toBe("Switch");
});
```

**✅ Avantages :**
- Très rapides (< 1 seconde)
- Isolés (pas de DB)
- Faciles à écrire
- Feedback immédiat

**❌ Inconvénients :**
- Ne testent pas l'intégration réelle
- Ne testent pas les controllers/routes

---

### Tests E2E (pas dans le projet, mais on pourrait)

**Code exemple :**
```typescript
test("POST /api/product - création réussie", async () => {
    const response = await supertest(app)
        .post('/api/product')
        .send({ title: "Switch", price: 299 });
    
    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Switch");
});
```

**✅ Avantages :**
- Testent le flow complet
- Testent les routes HTTP
- Confiance élevée

**❌ Inconvénients :**
- Lents (DB, network)
- Dépendances (Docker, DB)
- Setup complexe

**Stratégie recommandée :**
> Beaucoup de tests unitaires (rapides) + quelques tests E2E (critiques)

---

## Vertical Slices vs Layered Architecture

### Layered (Horizontal)

```
controllers/
  - productController.ts
  - orderController.ts
services/
  - productService.ts
  - orderService.ts
repositories/
  - productRepository.ts
  - orderRepository.ts
```

**Navigation pour ajouter une feature "Create Product" :**
1. Créer `productController.ts`
2. Créer `productService.ts`
3. Créer `productRepository.ts`
4. Naviguer entre 3 dossiers différents

---

### Vertical Slices (Notre projet)

```
product/
  ├── createProduct/
  │   ├── createProduct.usecase.ts
  │   └── createProduct.usecase.spec.ts
  ├── updateProduct/
  └── product.controller.ts
```

**Navigation pour ajouter une feature "Delete Product" :**
1. Créer `product/deleteProduct/`
2. Tout est dans le même module ✅

**Avantage énorme :**
> Pour comprendre ou modifier "Create Product", tout est au même endroit. Pas besoin de naviguer dans 10 dossiers.

---

## Express vs NestJS vs Fastify

### Express (Notre choix)

**✅ Avantages :**
- Simple et léger
- Énorme communauté
- Flexible
- Bien connu

**❌ Inconvénients :**
- Pas d'opinion (structure libre)
- Pas de DI intégrée
- Middleware basique

---

### NestJS

**✅ Avantages :**
- Architecture imposée (Angular-like)
- DI intégrée
- Décorateurs partout
- TypeScript first

**❌ Inconvénients :**
- Plus lourd
- Courbe d'apprentissage
- Plus de magie (abstractions)

**Quand utiliser NestJS ?**
> Quand on veut un framework opinionné qui impose une structure. Notre projet pourrait facilement migrer vers NestJS (mêmes principes).

---

### Fastify

**✅ Avantages :**
- Le plus rapide
- Validation de schéma intégrée
- Moderne

**❌ Inconvénients :**
- Communauté plus petite
- Moins de plugins

---

## Validation : Entité vs Zod vs Class-validator

### Dans les Entités (Notre projet)

```typescript
constructor(title: string, price: number) {
    this.validateTitle(title);
    this.validatePrice(price);
}

private validatePrice(price: number): void {
    if (price <= 0) throw new Error("Prix invalide");
}
```

**✅ Avantages :**
- Couplé avec la logique métier
- Simple et clair
- Pas de dépendance

**❌ Inconvénients :**
- Code verbeux
- Pas de validation de schéma JSON

---

### Zod

```typescript
const productSchema = z.object({
    title: z.string().min(3).max(100),
    price: z.number().positive().max(30000)
});

const product = productSchema.parse(data);
```

**✅ Avantages :**
- Validation de schéma
- Type inference automatique
- Messages d'erreur clairs

**❌ Inconvénients :**
- Dépendance externe
- Validation séparée de l'entité

---

### Class-validator

```typescript
class CreateProductDTO {
    @IsString()
    @MinLength(3)
    title: string;

    @IsNumber()
    @Min(0)
    price: number;
}
```

**✅ Avantages :**
- Décorateurs TypeScript
- Intégration NestJS

**❌ Inconvénients :**
- Dépendance
- Validation sur DTO, pas entité

---

## Résumé des Choix

| Aspect | Notre Choix | Alternative | Justification |
|--------|-------------|-------------|---------------|
| Architecture | Clean Architecture | MVC | Séparation responsabilités, testabilité |
| ORM | TypeORM | Prisma | Décorateurs + Repository pattern |
| Structure | Vertical Slices | Layered | Features regroupées |
| Tests | Unitaires | E2E | Rapides, isolés |
| Framework | Express | NestJS | Simple, flexible |
| Validation | Entités | Zod | Logique métier couplée |
| Déploiement | Monolithe | Microservices | Simplicité pour MVP |

**Tous ces choix sont défendables et cohérents entre eux.**

