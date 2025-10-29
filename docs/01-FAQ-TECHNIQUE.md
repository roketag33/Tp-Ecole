# FAQ Technique - Questions/Réponses

## Architecture et Design

### Q1 : Pourquoi avoir choisi la Clean Architecture ?

**R :** La Clean Architecture permet de :
- **Séparer les responsabilités** : Chaque couche a un rôle précis
- **Faciliter les tests** : On peut tester la logique métier sans dépendre de la DB ou du framework
- **Améliorer la maintenabilité** : Le code est organisé de manière logique et prévisible
- **Permettre l'évolution** : On peut changer de framework ou de DB sans tout réécrire

**Exemple concret dans le projet :**
```
Use Case (métier) → Interface Repository → Implémentation TypeORM
```
Si demain on veut passer à MongoDB, on change juste l'implémentation, pas le use case.

---

### Q2 : C'est quoi la "Screaming Architecture" ?

**R :** C'est une architecture qui "crie" ce que fait l'application dès qu'on regarde la structure.

**Dans notre projet :**
```
module/
  ├── product/      ← On voit immédiatement : gestion des produits
  ├── category/     ← Gestion des catégories
  └── order/        ← Gestion des commandes
```

Au lieu d'avoir :
```
controllers/
models/
services/
```
Où il faut fouiller partout pour comprendre les features.

---

### Q3 : Qu'est-ce qu'une Vertical Slice ?

**R :** C'est découper l'application par **fonctionnalité** plutôt que par **couche technique**.

**Exemple : Créer un produit**
```
product/
  └── createProduct/
      ├── createProduct.usecase.ts       ← Logique métier
      ├── createProduct.usecase.spec.ts  ← Tests
      └── (controller inclus au niveau module)
```

**Avantages :**
- Toute la logique d'une feature est au même endroit
- Facile à trouver et à modifier
- On peut travailler sur une feature sans toucher aux autres

---

### Q4 : Pourquoi l'inversion de dépendance ?

**R :** Pour que le code métier ne dépende PAS de l'implémentation technique.

**Sans inversion :**
```typescript
// Use case dépend directement de TypeORM ❌
class CreateProductUsecase {
    constructor(private typeOrmRepo: TypeOrmRepository) {}
}
```

**Avec inversion :**
```typescript
// Use case dépend d'une interface ✅
interface ProductRepository {
    save(product: Product): Promise<Product>;
}

class CreateProductUsecase {
    constructor(private productRepository: ProductRepository) {}
}
```

**Bénéfice :** On peut tester avec un FakeRepository, et changer de DB facilement.

---

## Principes SOLID

### Q5 : Comment respectez-vous le principe "Single Responsibility" ?

**R :** Chaque classe a **une seule raison de changer**.

**Exemples dans le projet :**
- **Product (entité)** : Gère uniquement la validation métier du produit
- **CreateProductUsecase** : Gère uniquement la création d'un produit
- **ProductController** : Gère uniquement le routing et la validation HTTP
- **ProductRepository** : Gère uniquement la persistance

Si on change la validation métier → on touche Product  
Si on change la DB → on touche Repository  
Si on change l'API → on touche Controller

---

### Q6 : Donnez un exemple de "Dependency Inversion" dans votre code

**R :** Les use cases dépendent d'**interfaces**, pas d'implémentations.

```typescript
// Interface (abstraction)
export interface ProductRepository {
    save(product: Product): Promise<Product>;
    findOneBy(criteria: Partial<Product>): Promise<Product | null>;
}

// Use case dépend de l'interface
export class CreateProductUsecase {
    constructor(private readonly productRepository: ProductRepository) {}
    
    async execute(dto: CreateProductDTO): Promise<Product> {
        const product = new Product(...);
        return await this.productRepository.save(product);
    }
}
```

Le use case ne sait pas si c'est TypeORM, MongoDB ou un fichier JSON. Il dépend de l'abstraction.

---

## Validation et Logique Métier

### Q7 : Où placez-vous la validation métier ?

**R :** **Dans les entités**, pas dans les controllers ou use cases.

**Exemple dans Product.ts :**
```typescript
constructor(title: string, price: number) {
    this.validateTitle(title);    // ✅ Validation dans l'entité
    this.validatePrice(price);
    
    this.title = title;
    this.price = price;
}

private validatePrice(price: number): void {
    if (price <= 0) {
        throw new Error("Le prix doit être supérieur à 0");
    }
}
```

**Pourquoi ?**
- La validation fait partie de la logique métier
- On ne peut pas créer un Product invalide
- Réutilisable partout (création, modification)

---

### Q8 : Pourquoi ne pas utiliser try-catch dans les use cases ?

**R :** Pour garder le code **simple et lisible**.

**Au lieu de :**
```typescript
// ❌ Try-catch partout
async execute(dto: CreateProductDTO): Promise<Product> {
    try {
        const product = new Product(...);
        try {
            return await this.productRepository.save(product);
        } catch (error) {
            throw new Error('Erreur save');
        }
    } catch (error) {
        throw new Error('Erreur création');
    }
}
```

**On fait :**
```typescript
// ✅ Simple et clair
async execute(dto: CreateProductDTO): Promise<Product> {
    const product = new Product(...);  // Lance une erreur si invalide
    return await this.productRepository.save(product);
}

// La gestion d'erreur est dans le controller avec .catch(next)
```

---

## Tests

### Q9 : Comment testez-vous sans base de données ?

**R :** Avec des **Fake Repositories** (implémentations en mémoire).

```typescript
class FakeProductRepository implements ProductRepository {
    private products: Product[] = [];

    async save(product: Product): Promise<Product> {
        this.products.push(product);
        return product;
    }

    async findOneBy(criteria: Partial<Product>): Promise<Product | null> {
        return this.products.find(p => p.id === criteria.id) || null;
    }
}
```

**Dans les tests :**
```typescript
test("création réussie", async () => {
    const fakeRepo = new FakeProductRepository();
    const useCase = new CreateProductUsecase(fakeRepo);
    
    const product = await useCase.execute({...});
    
    expect(product).toBeDefined();
});
```

**Avantages :**
- Tests rapides (pas de DB)
- Tests isolés
- Pas besoin de Docker pour les tests unitaires

---

### Q10 : Pourquoi 19 tests ? C'est suffisant ?

**R :** Oui, car on teste les **scénarios métier importants**, pas chaque ligne de code.

**Couverture des tests :**
- ✅ Cas nominal (création réussie)
- ✅ Validations métier (prix négatif, titre court, etc.)
- ✅ Règles de gestion (max 2 produits, stock insuffisant)
- ✅ Workflow des statuts (cart → paid → shipped)
- ✅ Gestion d'erreurs (produit inexistant, commande déjà payée)

On ne teste pas :
- ❌ Les getters/setters simples
- ❌ Le code du framework (Express, TypeORM)
- ❌ Les controllers (on pourrait faire des tests E2E pour ça)

---

## Base de Données et Persistance

### Q11 : Pourquoi TypeORM ? Pourquoi pas Prisma ou du SQL brut ?

**R :** TypeORM pour ce projet car :
- ✅ **Décorateurs TypeScript** : Définition des entités propre et claire
- ✅ **Migrations automatiques** : `synchronize: true` en dev
- ✅ **Relations faciles** : `@ManyToOne`, `@OneToMany`
- ✅ **Pattern Repository** : S'intègre bien avec Clean Architecture

**Comparaison :**
| Critère | TypeORM | Prisma | SQL brut |
|---------|---------|--------|----------|
| Type-safe | ✅ | ✅ | ❌ |
| Simplicité | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| Flexibilité | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Perf | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

---

### Q12 : Pourquoi avez-vous créé OrderTypeOrmRepository ?

**R :** Pour implémenter une méthode custom : `findCartOrder()`.

```typescript
export class OrderTypeOrmRepository implements OrderRepository {
    async findCartOrder(): Promise<Order | null> {
        return await this.repository.findOne({ 
            where: { status: 'cart' },
            relations: ['lines', 'lines.product']
        });
    }
}
```

Le repository TypeORM de base ne connaît pas cette logique métier. On l'encapsule dans une classe qui implémente notre interface.

---

## Logique Métier

### Q13 : Expliquez le workflow des statuts de commande

**R :** Une commande suit un cycle de vie précis :

```
┌────────┐    pay()    ┌──────┐   ship()   ┌─────────┐
│  cart  │ ─────────> │ paid │ ────────> │ shipped │
└────────┘            └──────┘           └─────────┘
    │
    │ cancel()
    ↓
┌──────────┐
│ canceled │
└──────────┘
```

**Règles :**
- Paiement : uniquement si `status = "cart"`
- Annulation : uniquement si `status = "cart"`
- Livraison : uniquement si `status = "paid"`
- Le stock est décrémenté au **paiement**, pas à la livraison

**Code dans Order.ts :**
```typescript
public pay(): void {
    if (this.status !== "cart") {
        throw new Error("La commande n'est pas en statut panier");
    }
    this.status = "paid";
    this.payedAt = new Date();
}
```

---

### Q14 : Pourquoi décrementer le stock au paiement et pas à la livraison ?

**R :** Logique métier classique e-commerce :
- **Au paiement** : Le produit est "réservé" pour le client
- **À la livraison** : C'est juste un changement de statut logistique

Si on décrémente à la livraison, plusieurs clients pourraient payer le même produit alors qu'il n'y a plus de stock.

**Exemple :**
- Stock : 1 Switch
- Client A paie → Stock = 0 (réservé pour A)
- Client B ne peut plus payer (stock insuffisant) ✅

---

### Q15 : Comment gérez-vous la limite de 5 produits et 2 fois le même ?

**R :** Validation dans la méthode `addLine()` de l'entité Order :

```typescript
public addLine(line: OrderLine): void {
    const existingLine = this.lines.find(l => l.productId === line.productId);

    if (existingLine) {
        // Max 2 fois le même produit
        if (existingLine.quantity + line.quantity > 2) {
            throw new Error("Maximum 2 fois le même produit");
        }
        existingLine.incrementQuantity(line.quantity);
    } else {
        // Max 5 produits différents
        if (this.lines.length >= 5) {
            throw new Error("Maximum 5 produits différents par commande");
        }
        this.lines.push(line);
    }
}
```

**Pourquoi dans l'entité ?**
- C'est une **règle métier**, pas une règle technique
- Impossible de violer cette règle, même si on ajoute un nouveau use case

---

## Questions Avancées

### Q16 : Comment feriez-vous évoluer ce projet vers une architecture microservices ?

**R :** Grâce à la Clean Architecture, c'est relativement simple :

**Aujourd'hui (Monolithe modulaire) :**
```
API Express
├── module/product
├── module/category
└── module/order
```

**Demain (Microservices) :**
```
API Gateway
├── Service Product (port 3001)
├── Service Category (port 3002)
└── Service Order (port 3003)
```

**Ce qui change :**
- Chaque module devient un service indépendant
- Communication par HTTP/gRPC au lieu d'imports directs
- Chaque service a sa propre base de données

**Ce qui ne change PAS :**
- Les use cases
- Les entités
- La logique métier

---

### Q17 : Comment ajouteriez-vous un système d'authentification ?

**R :** Avec un nouveau module `auth` et des middlewares :

```
module/
  └── auth/
      ├── login/
      ├── register/
      └── middleware/
          └── authMiddleware.ts
```

**Middleware d'authentification :**
```typescript
export const authMiddleware = (req: Request, res: Response, next: Function) => {
    const token = req.headers.authorization;
    
    if (!token) {
        return res.status(401).json({ message: "Non authentifié" });
    }
    
    // Vérifier le token JWT
    const user = verifyToken(token);
    req.user = user;
    next();
};
```

**Utilisation :**
```typescript
router.post('/product', authMiddleware, createProductHandler);
```

---

### Q18 : Comment gérer les transactions avec plusieurs opérations ?

**R :** Utiliser les transactions TypeORM dans le use case :

```typescript
export class PayOrderUsecase {
    async execute(orderId: number): Promise<void> {
        await AppDataSource.transaction(async (manager) => {
            // 1. Payer la commande
            const order = await manager.findOne(Order, { where: { id: orderId }});
            order.pay();
            await manager.save(order);
            
            // 2. Décrémenter le stock
            for (const line of order.lines) {
                const product = await manager.findOne(Product, { where: { id: line.productId }});
                product.decrementStock(line.quantity);
                await manager.save(product);
            }
            
            // Si erreur → rollback automatique
        });
    }
}
```

---

### Q19 : Pourquoi ne pas avoir mis les controllers dans les vertical slices ?

**R :** Choix d'organisation. On **pourrait** le faire :

**Option 1 (actuelle) :**
```
product/
  ├── product.controller.ts         ← Tous les endpoints
  ├── createProduct/
  │   └── createProduct.usecase.ts
  └── updateProduct/
      └── updateProduct.usecase.ts
```

**Option 2 (plus vertical) :**
```
product/
  ├── createProduct/
  │   ├── createProduct.usecase.ts
  │   └── createProduct.controller.ts  ← Endpoint dans la slice
  └── updateProduct/
      ├── updateProduct.usecase.ts
      └── updateProduct.controller.ts
```

Les deux sont valides. J'ai choisi l'option 1 car :
- Un seul fichier de routes par module (plus simple)
- Moins de duplication (DI, config express)

---

### Q20 : Comment testeriez-vous les controllers (tests E2E) ?

**R :** Avec Supertest et une vraie DB de test :

```typescript
import supertest from 'supertest';
import { buildApp } from './config/app';

describe("E2E: Create Product", () => {
    let app;
    
    beforeAll(async () => {
        // Initialiser DB test
        await AppDataSource.initialize();
        app = buildApp();
    });
    
    afterAll(async () => {
        await AppDataSource.destroy();
    });
    
    test("POST /api/product - création réussie", async () => {
        const response = await supertest(app)
            .post('/api/product')
            .send({
                title: "Nintendo Switch",
                description: "Console",
                price: 299,
                stock: 50
            });
        
        expect(response.status).toBe(201);
        expect(response.body.title).toBe("Nintendo Switch");
    });
});
```

Avec des conteneurs de test (testcontainers) pour isoler.

