# TP Final - E-commerce API

API REST pour un système e-commerce avec gestion des produits, catégories et commandes.

## Installation

1. Installer Node.js 20
2. Démarrer Docker
3. Créer le fichier `.env.local` à la racine (copier `.env` et adapter les valeurs)
4. Démarrer le conteneur PostgreSQL : `docker compose --env-file .env.local up -d`
5. Installer les dépendances : `yarn install`
6. Démarrer le serveur : `yarn dev`
7. Tester l'API : `http://localhost:3000/api/health`

## Tests

Lancer les tests : `yarn test`

## Architecture

- Clean Architecture / Hexagonale
- Screaming Architecture (organisation par feature)
- Vertical Slices
- Monolithe modulaire
- Inversion de dépendance sur les repositories
- Orienté objet avec encapsulation

## Structure

```
src/
├── config/          # Configuration app et DB
├── module/
│   ├── product/     # Module produit
│   ├── category/    # Module catégorie
│   └── order/       # Module commande
└── index.ts
```

## Features

- CRUD Product (titre, description, prix, prix promo, catégorie, stock)
- CRUD Category (titre, description, couleur)
- Création de commande avec lignes de produits
- Paiement de commande
- Annulation de commande
- Livraison de commande avec gestion du stock

