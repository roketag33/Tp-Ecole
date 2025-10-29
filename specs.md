# Spécifications - TP Final E-commerce

## PRODUCT

### US-1: Créer un produit

**En tant qu'** utilisateur  
**Je veux** pouvoir créer un produit  
**Afin de** le mettre en vente dans le catalogue

**Règles métier :**
- Prix > 0
- Prix < 30000
- Prix promo < prix (si défini)
- Titre > 2 caractères
- Titre < 100 caractères
- Description > 2 caractères
- Description < 500 caractères
- Stock > 0

#### Scénario 1 : Création réussie d'un produit

- **Étant donné** qu'il n'y a pas de produit enregistré
- **Quand** je crée un produit avec titre "Nintendo Switch", description "Console de jeu portable", prix 299, stock 50
- **Alors** le produit doit être créé avec succès

#### Scénario 2 : Création échouée - titre trop court

- **Étant donné** qu'il n'y a pas de produit enregistré
- **Quand** je crée un produit avec titre "NS"
- **Alors** une erreur doit être renvoyée "Le titre doit contenir au moins 3 caractères"

#### Scénario 3 : Création échouée - prix négatif

- **Étant donné** qu'il n'y a pas de produit enregistré
- **Quand** je crée un produit avec prix -10
- **Alors** une erreur doit être renvoyée "Le prix doit être supérieur à 0"

#### Scénario 4 : Création échouée - prix promo supérieur au prix

- **Étant donné** qu'il n'y a pas de produit enregistré
- **Quand** je crée un produit avec prix 200 et prix promo 250
- **Alors** une erreur doit être renvoyée "Le prix promo doit être inférieur au prix"

---

### US-2: Modifier un produit

**En tant qu'** utilisateur  
**Je veux** pouvoir modifier un produit existant  
**Afin de** mettre à jour ses informations

**Règles métier :** (identiques à US-1)

#### Scénario 1 : Modification réussie

- **Étant donné** qu'un produit existe avec l'identifiant 1
- **Quand** je modifie le produit avec titre "Switch OLED", prix 349
- **Alors** le produit doit être modifié avec succès

#### Scénario 2 : Modification échouée - produit inexistant

- **Étant donné** qu'aucun produit n'existe avec l'identifiant 999
- **Quand** je tente de modifier le produit 999
- **Alors** une erreur doit être renvoyée "Produit introuvable"

---

## CATEGORY

### US-3: Créer une catégorie

**En tant qu'** utilisateur  
**Je veux** pouvoir créer une catégorie de produits  
**Afin de** organiser mon catalogue

**Règles métier :**
- Titre > 2 caractères
- Titre < 100 caractères
- Description > 2 caractères
- Description < 500 caractères
- Couleur au format hexadécimal (optionnel)

#### Scénario 1 : Création réussie

- **Étant donné** qu'aucune catégorie n'existe
- **Quand** je crée une catégorie avec titre "Consoles", description "Consoles de jeux vidéo", couleur "#FF5733"
- **Alors** la catégorie doit être créée avec succès

#### Scénario 2 : Création échouée - titre trop court

- **Étant donné** qu'aucune catégorie n'existe
- **Quand** je crée une catégorie avec titre "Co"
- **Alors** une erreur doit être renvoyée "Le titre doit contenir au moins 3 caractères"

---

## ORDER

### US-4: Créer une commande / Ajouter un produit à une commande

**En tant qu'** utilisateur  
**Je veux** pouvoir ajouter des produits à ma commande  
**Afin de** préparer mon achat

**Règles métier :**
- Au moins 1 produit dans la commande
- Maximum 5 produits différents par commande
- Maximum 2 fois le même produit
- Si le produit existe déjà : quantité incrémentée
- Si commande existe (status = cart) : ajout/incrémentation dans la commande
- Si pas de commande : création d'une nouvelle commande
- Si pas de stock pour le produit : impossible d'ajouter

#### Scénario 1 : Création d'une nouvelle commande avec un produit

- **Étant donné** qu'il n'y a pas de commande en cours
- **Et** qu'un produit existe avec id 1, prix 100, stock 10
- **Quand** j'ajoute le produit 1 avec quantité 1
- **Alors** une nouvelle commande doit être créée avec status "cart"
- **Et** la commande doit contenir une ligne avec produit 1, quantité 1, prix unitaire 100
- **Et** le prix total doit être 100

#### Scénario 2 : Ajout d'un produit à une commande existante

- **Étant donné** qu'une commande existe avec status "cart" contenant produit 1, quantité 1
- **Et** qu'un produit 2 existe avec prix 50
- **Quand** j'ajoute le produit 2 avec quantité 1
- **Alors** la commande doit contenir 2 lignes de produits
- **Et** le prix total doit être mis à jour

#### Scénario 3 : Incrémentation de quantité pour un produit existant

- **Étant donné** qu'une commande existe avec status "cart" contenant produit 1, quantité 1
- **Quand** j'ajoute le produit 1 avec quantité 1
- **Alors** la ligne de commande doit avoir quantité 2
- **Et** le prix total doit être mis à jour

#### Scénario 4 : Échec - stock insuffisant

- **Étant donné** qu'un produit existe avec stock 0
- **Quand** je tente d'ajouter ce produit à une commande
- **Alors** une erreur doit être renvoyée "Stock insuffisant"

#### Scénario 5 : Échec - maximum 2 fois le même produit

- **Étant donné** qu'une commande existe avec produit 1, quantité 2
- **Quand** je tente d'ajouter le produit 1 une troisième fois
- **Alors** une erreur doit être renvoyée "Maximum 2 fois le même produit"

---

### US-5: Payer une commande

**En tant qu'** utilisateur  
**Je veux** pouvoir payer ma commande  
**Afin de** valider mon achat

**Règles métier :**
- Uniquement si status = "cart"
- Passe le status à "paid"
- Définit la date de paiement (payedAt)
- Décrémente le stock des produits

#### Scénario 1 : Paiement réussi

- **Étant donné** qu'une commande existe avec status "cart" et 2 produits
- **Quand** je paie la commande
- **Alors** le status doit passer à "paid"
- **Et** la date de paiement doit être définie
- **Et** le stock de chaque produit doit être décrémenté

#### Scénario 2 : Échec - commande déjà payée

- **Étant donné** qu'une commande existe avec status "paid"
- **Quand** je tente de payer la commande
- **Alors** une erreur doit être renvoyée "La commande n'est pas en statut panier"

---

### US-6: Annuler une commande

**En tant qu'** utilisateur  
**Je veux** pouvoir annuler ma commande  
**Afin de** renoncer à mon achat

**Règles métier :**
- Uniquement si status = "cart"
- Passe le status à "canceled"
- Définit la date d'annulation (canceledAt)

#### Scénario 1 : Annulation réussie

- **Étant donné** qu'une commande existe avec status "cart"
- **Quand** j'annule la commande
- **Alors** le status doit passer à "canceled"
- **Et** la date d'annulation doit être définie

#### Scénario 2 : Échec - commande déjà payée

- **Étant donné** qu'une commande existe avec status "paid"
- **Quand** je tente d'annuler la commande
- **Alors** une erreur doit être renvoyée "La commande n'est pas en statut panier"

---

### US-7: Livrer une commande

**En tant qu'** administrateur  
**Je veux** pouvoir marquer une commande comme livrée  
**Afin de** suivre l'état de livraison

**Règles métier :**
- Uniquement si status = "paid"
- Passe le status à "shipped"

#### Scénario 1 : Livraison réussie

- **Étant donné** qu'une commande existe avec status "paid"
- **Quand** je livre la commande
- **Alors** le status doit passer à "shipped"

#### Scénario 2 : Échec - commande non payée

- **Étant donné** qu'une commande existe avec status "cart"
- **Quand** je tente de livrer la commande
- **Alors** une erreur doit être renvoyée "La commande doit être payée"

