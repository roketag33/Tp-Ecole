# Questions d'Entretien Probables

## Questions sur l'Architecture

### Q1 : "Expliquez-moi votre architecture en 2 minutes"

**Réponse :**
> "J'ai utilisé une Clean Architecture avec des Vertical Slices. Le projet est organisé en 3 modules indépendants : Product, Category et Order. Chaque module contient ses entités avec la logique métier, des use cases pour orchestrer les actions, et des controllers pour l'API HTTP. J'utilise le pattern Repository avec inversion de dépendance pour découpler la logique métier de la persistance TypeORM/PostgreSQL."

**Points clés :**
- Clean Architecture
- Vertical Slices  
- Séparation des responsabilités
- Inversion de dépendance

---

### Q2 : "Pourquoi avoir choisi cette architecture ?"

**Réponse :**
> "Pour 3 raisons principales :
> 1. **Testabilité** : Je peux tester la logique métier sans base de données grâce aux FakeRepositories
> 2. **Maintenabilité** : Chaque feature est isolée, facile à trouver et à modifier
> 3. **Évolutivité** : Je peux facilement ajouter de nouvelles features ou même migrer vers des microservices sans réécrire la logique métier"

---

### Q3 : "C'est quoi la différence entre un Use Case et un Service ?"

**Réponse :**
> "Un Use Case représente une **action métier précise** (ex: CreateProduct), alors qu'un Service est souvent plus générique et technique (ex: EmailService, LoggerService).
> 
> Dans mon projet, chaque use case a une responsabilité unique et suit un scénario métier. Par exemple, PayOrderUsecase ne fait que payer une commande, rien d'autre. C'est plus clair et plus testable qu'un gros OrderService avec 10 méthodes."

---

### Q4 : "Pourquoi mettre la validation dans les entités ?"

**Réponse :**
> "Parce que la validation fait partie de la **logique métier**, pas de la couche HTTP. Si je valide dans le controller, je peux créer un Product invalide depuis un autre use case. En mettant la validation dans le constructeur de l'entité, il est **impossible** de créer un produit invalide, peu importe d'où on vient.
> 
> C'est le principe d'**encapsulation** : l'entité se protège elle-même."

---

## Questions sur les Choix Techniques

### Q5 : "Pourquoi TypeORM et pas Prisma ?"

**Réponse :**
> "TypeORM s'intègre bien avec les décorateurs TypeScript, ce qui me permet d'avoir l'entité métier ET le mapping DB dans la même classe. Avec Prisma, j'aurais dû séparer le schema et les entités, ce qui va moins bien avec une Clean Architecture.
> 
> Cela dit, Prisma est excellent pour d'autres cas d'usage (type-safety, DX moderne). C'est un choix contextuel."

---

### Q6 : "Pourquoi pas de try-catch dans vos use cases ?"

**Réponse :**
> "Pour garder le code simple et lisible. Les erreurs métier (validations) remontent naturellement via des `throw Error`. Je les attrape dans le controller avec `.catch(next)` qui les passe au middleware global de gestion d'erreurs.
> 
> Mettre des try-catch partout alourdit le code sans apporter de valeur. Si j'ai besoin d'une gestion d'erreur spécifique (ex: transaction), je le fais au bon endroit."

---

### Q7 : "Comment gérez-vous les transactions ?"

**Réponse :**
> "Actuellement, chaque opération est atomique (un seul save). Pour le paiement de commande, j'ai plusieurs saves (order + décrémentation stock). Dans un vrai projet, j'utiliserais les transactions TypeORM :
> 
> ```typescript
> await AppDataSource.transaction(async (manager) => {
>     await manager.save(order);
>     await manager.save(product);
> });
> ```
> 
> Si une erreur survient, rollback automatique."

---

## Questions sur les Tests

### Q8 : "Pourquoi utiliser des Fake Repositories ?"

**Réponse :**
> "Pour tester la logique métier de manière isolée, sans dépendre d'une vraie base de données.
> 
> **Avantages :**
> - Tests rapides (< 1 seconde pour tous)
> - Pas de setup Docker
> - Facile de simuler des cas limites
> - Tests déterministes
> 
> Je pourrais aussi faire des tests E2E avec une vraie DB pour tester l'intégration complète."

---

### Q9 : "19 tests, c'est suffisant ?"

**Réponse :**
> "Oui pour un MVP. Je teste les scénarios métier importants :
> - Cas nominaux (création réussie)
> - Validations métier (prix négatif, titre court)
> - Règles de gestion (max 2 produits, stock)
> - Workflow des statuts
> 
> Je ne teste pas les getters/setters ou le code du framework. Dans un vrai projet, j'ajouterais des tests E2E pour les routes critiques."

---

### Q10 : "Comment testeriez-vous un controller ?"

**Réponse :**
> "Avec Supertest et une base de test (testcontainers) :
> 
> ```typescript
> test('POST /api/product', async () => {
>     const response = await supertest(app)
>         .post('/api/product')
>         .send({ title: 'Switch', price: 299 });
>     
>     expect(response.status).toBe(201);
> });
> ```
> 
> Mais je privilégie les tests unitaires pour la rapidité."

---

## Questions sur SOLID

### Q11 : "Donnez un exemple de chaque principe SOLID dans votre code"

**S - Single Responsibility**
> "Product.ts gère uniquement la validation métier. ProductRepository gère uniquement la persistance."

**O - Open/Closed**
> "Je peux ajouter un nouveau use case (DeleteProduct) sans modifier les existants."

**L - Liskov Substitution**
> "Tous mes repositories implémentent la même interface, donc interchangeables."

**I - Interface Segregation**
> "ProductRepository a uniquement les méthodes nécessaires (save, find), pas de méthodes inutiles."

**D - Dependency Inversion**
> "CreateProductUsecase dépend de l'interface ProductRepository, pas de TypeORM."

---

### Q12 : "C'est quoi le principe DRY et comment l'appliquez-vous ?"

**Réponse :**
> "Don't Repeat Yourself. Plutôt que de dupliquer la validation dans create ET update, j'ai centralisé dans l'entité :
> 
> ```typescript
> constructor() {
>     this.validatePrice(price); // Réutilisé
> }
> 
> update() {
>     this.validatePrice(price); // Même validation
> }
> 
> private validatePrice(price: number) {
>     // Logique unique
> }
> ```

---

## Questions sur la Logique Métier

### Q13 : "Expliquez le workflow d'une commande"

**Réponse :**
> "Une commande suit ce cycle :
> 1. **cart** : Panier en cours de construction
> 2. **paid** : Payée (stock décrémenté)
> 3. **shipped** : Expédiée
> 
> Ou annulée :
> - **canceled** : Annulée (uniquement depuis cart)
> 
> Chaque transition est protégée. Par exemple, on ne peut pas payer une commande déjà payée, ni annuler une commande déjà payée."

---

### Q14 : "Pourquoi décrémenter le stock au paiement ?"

**Réponse :**
> "Logique métier classique : quand un client paie, on 'réserve' le produit pour lui. Si on décrémente à la livraison, plusieurs clients pourraient payer le même produit en rupture de stock.
> 
> Au paiement, le produit est engagé. La livraison est juste un changement d'état logistique."

---

### Q15 : "Comment gérez-vous la limite de 5 produits et 2 fois le même ?"

**Réponse :**
> "Dans la méthode `addLine()` de l'entité Order :
> 
> ```typescript
> if (this.lines.length >= 5) {
>     throw new Error('Max 5 produits');
> }
> 
> if (existingLine.quantity + quantity > 2) {
>     throw new Error('Max 2 fois le même');
> }
> ```
> 
> C'est encapsulé dans l'entité, donc impossible de violer cette règle, même si j'ajoute un nouveau use case."

---

## Questions d'Évolution

### Q16 : "Comment ajouteriez-vous de l'authentification ?"

**Réponse :**
> "Je créerais un module `auth` avec :
> 1. Un use case `LoginUsecase` qui génère un JWT
> 2. Un middleware `authMiddleware` qui vérifie le token
> 3. Application du middleware sur les routes protégées
> 
> ```typescript
> router.post('/product', authMiddleware, createProductHandler);
> ```

---

### Q17 : "Comment passeriez-vous en microservices ?"

**Réponse :**
> "Grâce à la Clean Architecture, c'est assez simple :
> 1. Chaque module devient un service indépendant
> 2. Communication par HTTP/gRPC au lieu d'imports directs
> 3. Chaque service a sa propre DB
> 
> **Ce qui ne change pas** : les use cases, les entités, la logique métier.
> 
> **Ce qui change** : l'infrastructure (communication, déploiement)."

---

### Q18 : "Comment géreriez-vous un cache ?"

**Réponse :**
> "Plusieurs options :
> 1. **Redis** en façade du repository
> 2. **Decorator pattern** sur le repository
> 
> ```typescript
> class CachedProductRepository implements ProductRepository {
>     constructor(
>         private repo: ProductRepository,
>         private cache: Redis
>     ) {}
>     
>     async findOneBy(criteria) {
>         const cached = await this.cache.get(criteria.id);
>         if (cached) return cached;
>         
>         const product = await this.repo.findOneBy(criteria);
>         await this.cache.set(criteria.id, product);
>         return product;
>     }
> }
> ```

---

### Q19 : "Que manque-t-il pour un projet production-ready ?"

**Réponse :**
> "Plusieurs choses :
> - **Auth/Authorization** : JWT, rôles, permissions
> - **Logs structurés** : Winston, correlation IDs
> - **Monitoring** : métriques (Prometheus), alertes
> - **Rate limiting** : éviter les abus
> - **Tests E2E** : tester les routes critiques
> - **CI/CD** : GitHub Actions, déploiement automatique
> - **Environnements** : dev, staging, prod
> - **Secrets management** : variables d'env sécurisées
> - **Migrations DB** : gestion des schémas
> - **Documentation OpenAPI** : Swagger
> - **Validation des inputs** : plus robuste (Zod)
> - **Gestion des erreurs** : codes HTTP appropriés, logging"

---

### Q20 : "Comment déployeriez-vous ce projet ?"

**Réponse :**
> "Plusieurs options selon le budget :
> 
> **Option 1 - Simple (Heroku, Render)** :
> - `git push` et c'est déployé
> - Ajout d'un addon PostgreSQL
> 
> **Option 2 - Docker (AWS ECS, Google Cloud Run)** :
> - Dockerfile pour l'API
> - RDS pour PostgreSQL
> - Load balancer
> 
> **Option 3 - Kubernetes** :
> - Déploiement avec Helm charts
> - Autoscaling
> - Rolling updates
> 
> Pour un MVP, j'irais avec Render (simple et gratuit)."

---

## Questions Pièges

### Q21 : "Votre code est trop complexe pour un simple CRUD, non ?"

**Réponse :**
> "C'est vrai que pour un simple CRUD, c'est un peu overkill. Mais :
> 1. Le projet a des règles métier (max 2 produits, workflow statuts)
> 2. L'objectif pédagogique était d'apprendre la Clean Architecture
> 3. Cette structure facilite l'évolution (déjà 3 modules, 20+ features)
> 
> Pour un vrai CRUD basique, j'utiliserais un framework comme NestJS ou même du SQL brut avec des migrations."

---

### Q22 : "Pourquoi ne pas avoir utilisé NestJS qui a tout ça intégré ?"

**Réponse :**
> "NestJS impose beaucoup de choses (décorateurs, modules, DI). C'est excellent mais je voulais comprendre les concepts sous-jacents en les implémentant moi-même.
> 
> Maintenant que je maîtrise Clean Architecture, je pourrais facilement utiliser NestJS qui suit les mêmes principes."

---

### Q23 : "Vos tests ne testent pas les routes HTTP ?"

**Réponse :**
> "C'est vrai, j'ai privilégié les tests unitaires pour la rapidité. Dans un projet réel, j'ajouterais des tests E2E pour les routes critiques (paiement, création commande).
> 
> Mais 90% de la valeur vient des tests unitaires qui couvrent la logique métier."

