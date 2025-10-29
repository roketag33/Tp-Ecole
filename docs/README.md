# Documentation TP Final E-commerce

Bienvenue dans la documentation complète du projet ! 📚

## 📖 Organisation de la Documentation

### Pour la Présentation

1. **[Guide de Présentation](./02-GUIDE-PRESENTATION.md)** ⭐ **À LIRE EN PREMIER**
   - Plan structuré de présentation (15-20 min)
   - Script de démo
   - Conseils pour le jour J
   - Gestion du temps

2. **[Scénarios de Démo](./05-SCENARIOS-DEMO.md)**
   - 5 scénarios complets avec commandes curl
   - Flow e-commerce complet
   - Démonstration des validations
   - Workflow des statuts

### Pour Répondre aux Questions

3. **[FAQ Technique](./01-FAQ-TECHNIQUE.md)**
   - 20 questions/réponses techniques
   - Architecture, SOLID, tests
   - Exemples de code
   - Justifications des choix

4. **[Questions d'Entretien](./06-QUESTIONS-ENTRETIEN.md)**
   - Questions probables en entretien
   - Réponses détaillées
   - Questions pièges
   - Comment défendre ses choix

### Pour Approfondir

5. **[Architecture Détaillée](./03-ARCHITECTURE-DETAILLEE.md)**
   - Schémas d'architecture
   - Flow d'une requête
   - Patterns utilisés
   - Gestion des erreurs

6. **[Comparaisons](./04-COMPARAISONS.md)**
   - Clean Architecture vs MVC
   - TypeORM vs Prisma vs SQL brut
   - Monolithe vs Microservices
   - Express vs NestJS

7. **[Points Forts et Faibles](./07-POINTS-FORTS-FAIBLES.md)**
   - Ce qui est excellent
   - Axes d'amélioration
   - Priorisation
   - Ce qu'on ferait différemment

---

## 🎯 Parcours Recommandés

### Parcours "Je présente dans 1 heure"

1. Lire **[Guide de Présentation](./02-GUIDE-PRESENTATION.md)** (10 min)
2. Préparer la démo avec **[Scénarios](./05-SCENARIOS-DEMO.md)** (15 min)
3. Relire **[Points Forts](./07-POINTS-FORTS-FAIBLES.md)** (5 min)
4. Répéter la démo (30 min)

### Parcours "Je veux tout comprendre"

1. **[Architecture Détaillée](./03-ARCHITECTURE-DETAILLEE.md)** - Comprendre la structure
2. **[FAQ Technique](./01-FAQ-TECHNIQUE.md)** - Comprendre les choix
3. **[Comparaisons](./04-COMPARAISONS.md)** - Comprendre les alternatives
4. **[Points Forts et Faibles](./07-POINTS-FORTS-FAIBLES.md)** - Vision critique
5. **[Guide de Présentation](./02-GUIDE-PRESENTATION.md)** - Préparer la présentation

### Parcours "Entretien technique"

1. **[Questions d'Entretien](./06-QUESTIONS-ENTRETIEN.md)** - Questions probables
2. **[FAQ Technique](./01-FAQ-TECHNIQUE.md)** - Détails techniques
3. **[Comparaisons](./04-COMPARAISONS.md)** - Défendre ses choix

---

## 🚀 Quick Start

### Lancer le projet

```bash
# Démarrer la base de données
docker compose --env-file .env.local up -d

# Installer les dépendances
yarn install

# Lancer l'API
yarn dev

# Lancer les tests
yarn test:once
```

### Tester l'API

```bash
# Health check
curl http://localhost:3000/api/health

# Créer un produit
curl -X POST http://localhost:3000/api/product \
  -H "Content-Type: application/json" \
  -d '{"title":"Nintendo Switch","description":"Console","price":299,"stock":10}'
```

---

## 📚 Documentation Projet Principale

- **[README.md](../readme.md)** - Installation et setup
- **[specs.md](../specs.md)** - User Stories et scénarios Given/When/Then
- **[API.md](../API.md)** - Documentation des endpoints
- **[RECAP.md](../RECAP.md)** - Récapitulatif complet du projet

---

## 💡 Conseils Généraux

### Pour la Présentation

✅ **À faire :**
- Commencer par une démo rapide
- Montrer du code (entité, use case, test)
- Expliquer les choix d'architecture
- Lancer les tests en live
- Garder du temps pour les questions

❌ **À éviter :**
- Lire le code ligne par ligne
- Passer trop de temps sur la config
- Supposer que tout le monde connaît SOLID
- Montrer des slides pendant 15 minutes

### Pour Répondre aux Questions

1. **Écouter la question complète**
2. **Reformuler** si nécessaire
3. **Répondre simplement** d'abord
4. **Donner un exemple** du projet
5. **Mentionner les alternatives** si pertinent

### En cas de question difficile

> "C'est une excellente question. Dans ce projet, j'ai choisi X pour la raison Y. Dans un contexte différent, Z pourrait être plus approprié."

---

## 🎓 Ressources Complémentaires

### Clean Architecture

- [Clean Architecture - Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Vertical Slice Architecture](https://jimmybogard.com/vertical-slice-architecture/)

### SOLID

- [SOLID Principles](https://www.digitalocean.com/community/conceptual-articles/s-o-l-i-d-the-first-five-principles-of-object-oriented-design)

### TypeScript & Node

- [TypeORM Documentation](https://typeorm.io/)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

---

## 🤝 Contributions

Si tu trouves des erreurs ou veux ajouter des questions/réponses :
1. Les fichiers sont en Markdown
2. Structure claire avec titres
3. Exemples de code quand pertinent

---

## 📞 Support

Si tu as besoin d'aide pour préparer la présentation :
- Relis le **[Guide de Présentation](./02-GUIDE-PRESENTATION.md)**
- Pratique avec les **[Scénarios de Démo](./05-SCENARIOS-DEMO.md)**
- Prépare des réponses aux **[Questions d'Entretien](./06-QUESTIONS-ENTRETIEN.md)**

**Bon courage pour la présentation ! 🚀**

