# Documentation API - TP Final E-commerce

## Base URL
`http://localhost:3000/api`

## Endpoints

### Health Check
- **GET** `/api/health`
  - Retourne : `OK`

---

## Products

### Créer un produit
- **POST** `/api/product`
- Body:
```json
{
  "title": "Nintendo Switch",
  "description": "Console de jeu portable",
  "price": 299,
  "stock": 50,
  "promoPrice": 249,
  "categoryId": 1
}
```

### Lister tous les produits
- **GET** `/api/products`

### Récupérer un produit
- **GET** `/api/product/:id`

### Modifier un produit
- **PUT** `/api/product/:id`
- Body: (mêmes champs que la création)

### Supprimer un produit
- **DELETE** `/api/product/:id`

---

## Categories

### Créer une catégorie
- **POST** `/api/category`
- Body:
```json
{
  "title": "Consoles",
  "description": "Consoles de jeux vidéo",
  "color": "#FF5733"
}
```

### Lister toutes les catégories
- **GET** `/api/categories`

### Récupérer une catégorie
- **GET** `/api/category/:id`

### Modifier une catégorie
- **PUT** `/api/category/:id`
- Body: (mêmes champs que la création)

### Supprimer une catégorie
- **DELETE** `/api/category/:id`

---

## Orders

### Ajouter un produit à une commande
- **POST** `/api/order/add-product`
- Body:
```json
{
  "productId": 1,
  "quantity": 2
}
```
- Crée une nouvelle commande si aucune commande "cart" n'existe
- Ajoute le produit à la commande existante sinon

### Récupérer une commande
- **GET** `/api/order/:id`

### Payer une commande
- **POST** `/api/order/:id/pay`
- Change le status de "cart" à "paid"
- Décrémente le stock des produits

### Annuler une commande
- **POST** `/api/order/:id/cancel`
- Change le status de "cart" à "canceled"

### Expédier une commande
- **POST** `/api/order/:id/ship`
- Change le status de "paid" à "shipped"

---

## Règles métier

### Products
- Prix > 0 et < 30000
- Prix promo < prix (si défini)
- Titre : 3-100 caractères
- Description : 3-500 caractères
- Stock >= 0

### Categories
- Titre : 3-100 caractères
- Description : 3-500 caractères
- Couleur : format hexadécimal #RRGGBB (optionnel)

### Orders
- Au moins 1 produit
- Maximum 5 produits différents
- Maximum 2 fois le même produit
- Stock vérifié avant ajout
- Status : cart → paid → shipped
- Annulation possible uniquement en status "cart"
- Paiement possible uniquement en status "cart"
- Expédition possible uniquement en status "paid"

