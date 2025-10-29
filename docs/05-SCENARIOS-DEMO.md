# Scénarios de Démonstration

## Scénario 1 : Flow Complet E-commerce

### Objectif
Montrer le cycle complet : Catégorie → Produit → Commande → Paiement

### Script

```bash
# 1. Créer une catégorie "Consoles"
curl -X POST http://localhost:3000/api/category \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Consoles",
    "description": "Consoles de jeux vidéo nouvelle génération",
    "color": "#FF5733"
  }'

# Réponse attendue :
# {
#   "id": 1,
#   "title": "Consoles",
#   "description": "Consoles de jeux vidéo nouvelle génération",
#   "color": "#FF5733"
# }
```

```bash
# 2. Créer un produit "Nintendo Switch" avec stock = 5
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch OLED",
    "description": "Console portable avec écran OLED 7 pouces",
    "price": 349,
    "stock": 5,
    "categoryId": 1
  }'

# Réponse attendue :
# {
#   "id": 1,
#   "title": "Nintendo Switch OLED",
#   "price": 349,
#   "stock": 5,
#   "categoryId": 1
# }
```

```bash
# 3. Créer un deuxième produit
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Legend of Zelda",
    "description": "Jeu d'\''aventure",
    "price": 59,
    "stock": 20
  }'
```

```bash
# 4. Ajouter Switch à une commande (quantité = 2)
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 2
  }'

# Réponse attendue :
# {
#   "id": 1,
#   "status": "cart",
#   "lines": [{
#     "productId": 1,
#     "quantity": 2,
#     "unitPrice": 349
#   }],
#   "totalPrice": 698
# }
```

```bash
# 5. Ajouter Zelda à la même commande
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 2,
    "quantity": 1
  }'

# Total attendu : 698 + 59 = 757
```

```bash
# 6. Consulter la commande
curl http://localhost:3000/api/order/1

# On voit :
# - 2 lignes de produits
# - totalPrice: 757
# - status: "cart"
```

```bash
# 7. Payer la commande
curl -X POST http://localhost:3000/api/order/1/pay

# Réponse attendue :
# { "message": "Commande payée avec succès" }
```

```bash
# 8. Vérifier le stock du produit 1 (devrait passer de 5 à 3)
curl http://localhost:3000/api/product/1

# Réponse attendue :
# {
#   "id": 1,
#   "title": "Nintendo Switch OLED",
#   "stock": 3  ← Décrémenté de 2
# }
```

```bash
# 9. Re-consulter la commande (statut changé)
curl http://localhost:3000/api/order/1

# On voit :
# - status: "paid"
# - payedAt: "2025-..."
```

```bash
# 10. Expédier la commande
curl -X POST http://localhost:3000/api/order/1/ship

# Réponse attendue :
# { "message": "Commande expédiée avec succès" }
```

**Points à souligner pendant la démo :**
- ✅ Création de ressources liées (catégorie → produit)
- ✅ Commande incrémente automatiquement (2 lignes)
- ✅ Calcul du total automatique
- ✅ Stock décrémenté au paiement
- ✅ Workflow des statuts (cart → paid → shipped)

---

## Scénario 2 : Validations Métier

### Objectif
Montrer que les règles métier sont bien appliquées

### Script

```bash
# 1. Produit avec titre trop court
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "NS",
    "description": "Console",
    "price": 299,
    "stock": 10
  }'

# Réponse attendue (400) :
# { "message": "Le titre doit contenir au moins 3 caractères" }
```

```bash
# 2. Produit avec prix négatif
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch",
    "description": "Console",
    "price": -100,
    "stock": 10
  }'

# Réponse attendue (400) :
# { "message": "Le prix doit être supérieur à 0" }
```

```bash
# 3. Prix promo supérieur au prix normal
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch",
    "description": "Console",
    "price": 200,
    "promoPrice": 250,
    "stock": 10
  }'

# Réponse attendue (400) :
# { "message": "Le prix promo doit être inférieur au prix" }
```

```bash
# 4. Catégorie avec couleur invalide
curl -X POST http://localhost:3000/api/category \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Consoles",
    "description": "Jeux vidéo",
    "color": "rouge"
  }'

# Réponse attendue (400) :
# { "message": "La couleur doit être au format hexadécimal (#RRGGBB)" }
```

**Points à souligner :**
- ✅ Validation dans l'entité, pas dans le controller
- ✅ Messages d'erreur clairs
- ✅ Impossible de créer des données invalides

---

## Scénario 3 : Règles de Gestion Commande

### Objectif
Montrer les limites : max 5 produits, max 2 fois le même, stock

### Script

```bash
# Créer 5 produits différents
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/product \
    -H "Content-Type: application/json" \
    -d "{
      \"title\": \"Produit $i\",
      \"description\": \"Description $i\",
      \"price\": 100,
      \"stock\": 10
    }"
done
```

```bash
# Ajouter 5 produits à une commande (OK)
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/order/add-product \
    -H "Content-Type: application/json" \
    -d "{
      \"productId\": $i,
      \"quantity\": 1
    }"
done

# Consulter la commande
curl http://localhost:3000/api/order/1
# On voit 5 lignes ✅
```

```bash
# Essayer d'ajouter un 6ème produit différent
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 6,
    "quantity": 1
  }'

# Réponse attendue (400) :
# { "message": "Maximum 5 produits différents par commande" }
```

```bash
# Créer une nouvelle commande avec produit 1 quantité 2
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 2
  }'

# OK (on a le droit à 2 max)
```

```bash
# Essayer d'ajouter une 3ème fois le même produit
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 1
  }'

# Réponse attendue (400) :
# { "message": "Maximum 2 fois le même produit" }
```

```bash
# Créer un produit avec stock = 0
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Produit rupture",
    "description": "Plus de stock",
    "price": 50,
    "stock": 0
  }'

# Essayer de l'ajouter à une commande
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 7,
    "quantity": 1
  }'

# Réponse attendue (400) :
# { "message": "Stock insuffisant" }
```

**Points à souligner :**
- ✅ Règles métier encapsulées dans l'entité Order
- ✅ Impossible de violer les limites
- ✅ Vérification du stock avant ajout

---

## Scénario 4 : Workflow des Statuts

### Objectif
Montrer que seules certaines transitions sont autorisées

### Script

```bash
# 1. Créer une commande
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 1
  }'

# status = "cart"
```

```bash
# 2. Essayer d'expédier sans payer
curl -X POST http://localhost:3000/api/order/1/ship

# Réponse attendue (400) :
# { "message": "La commande doit être payée" }
```

```bash
# 3. Payer la commande
curl -X POST http://localhost:3000/api/order/1/pay

# status passe à "paid"
```

```bash
# 4. Essayer de payer à nouveau
curl -X POST http://localhost:3000/api/order/1/pay

# Réponse attendue (400) :
# { "message": "La commande n'est pas en statut panier" }
```

```bash
# 5. Essayer d'annuler une commande payée
curl -X POST http://localhost:3000/api/order/1/cancel

# Réponse attendue (400) :
# { "message": "La commande n'est pas en statut panier" }
```

```bash
# 6. Expédier la commande (OK maintenant)
curl -X POST http://localhost:3000/api/order/1/ship

# status passe à "shipped"
```

```bash
# 7. Créer une nouvelle commande et l'annuler
curl -X POST http://localhost:3000/api/order/add-product \
  -H "Content-Type: application/json" \
  -d '{"productId": 1, "quantity": 1}'

curl -X POST http://localhost:3000/api/order/2/cancel

# status passe à "canceled" ✅
```

**Schéma à dessiner pendant la démo :**
```
cart ──pay()──→ paid ──ship()──→ shipped
 │
 └──cancel()──→ canceled
```

**Points à souligner :**
- ✅ Transitions protégées par des guards
- ✅ Impossible de payer 2 fois
- ✅ Impossible d'annuler après paiement
- ✅ Logique encapsulée dans l'entité

---

## Scénario 5 : Modification de Produit

### Objectif
Montrer que la validation fonctionne aussi en modification

### Script

```bash
# 1. Créer un produit
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch",
    "description": "Console",
    "price": 299,
    "stock": 10
  }'
```

```bash
# 2. Modifier avec des données valides
curl -X PUT http://localhost:3000/api/product/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch OLED",
    "description": "Console avec écran OLED",
    "price": 349,
    "stock": 15
  }'

# Réponse attendue :
# { "message": "Produit modifié avec succès" }
```

```bash
# 3. Modifier avec prix invalide
curl -X PUT http://localhost:3000/api/product/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Nintendo Switch OLED",
    "description": "Console",
    "price": -50,
    "stock": 15
  }'

# Réponse attendue (400) :
# { "message": "Le prix doit être supérieur à 0" }
```

```bash
# 4. Essayer de modifier un produit inexistant
curl -X PUT http://localhost:3000/api/product/999 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "description": "Test",
    "price": 100,
    "stock": 10
  }'

# Réponse attendue (400) :
# { "message": "Produit introuvable" }
```

**Points à souligner :**
- ✅ Même validation pour création et modification
- ✅ Méthode `update()` dans l'entité
- ✅ DRY : validation réutilisée

---

## Conseils pour la Démo Live

### Préparation

1. **Avoir Postman prêt** avec collections sauvegardées
2. **Avoir un terminal** avec l'API lancée
3. **Avoir un 2ème terminal** pour les requêtes curl
4. **Base de données vide** (docker compose down/up pour reset)

### Déroulement

1. **Commencer par le scénario 1** (flow complet)
2. **Montrer 2-3 validations** du scénario 2
3. **Montrer le workflow** des statuts (scénario 4)
4. **Garder du temps pour les questions**

### En cas de bug

> "C'est intéressant, ça montre l'importance des tests. Dans un vrai projet, on aurait un test E2E qui aurait attrapé ça."

Puis basculer sur un scénario qui marche.

---

## Checklist Avant la Démo

- [ ] Docker lancé
- [ ] Base de données up (`docker compose up`)
- [ ] API lancée (`yarn dev`)
- [ ] Postman ouvert avec collections
- [ ] Terminal prêt pour curl
- [ ] Tests lancés une fois (`yarn test:once`)
- [ ] Base vidée si besoin

