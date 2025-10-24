# Vue 3 + TypeScript + TSX Template 🚀

[![CI](https://github.com/yourusername/vue3-tsx-template/workflows/CI/badge.svg)](https://github.com/yourusername/vue3-tsx-template/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Un template moderne et complet pour démarrer rapidement vos projets **Vue 3** avec **TypeScript** et **TSX**. Prêt à l'emploi avec toutes les configurations nécessaires pour un développement professionnel.

## ✨ Fonctionnalités

- ⚡️ **Vue 3** - Framework progressif avec Composition API
- 🔷 **TypeScript** - Support complet du typage statique
- 🎨 **TSX/JSX** - Syntaxe JSX pour Vue avec `@vitejs/plugin-vue-jsx`
- ⚡️ **Vite** - Build ultra-rapide et HMR instantané
- 🍍 **Pinia** - State management type-safe et moderne
- 🛣️ **Vue Router** - Routing avec routes typées
- 🎨 **TailwindCSS** - Framework CSS utility-first
- ✅ **Vitest** - Tests unitaires rapides avec couverture
- 🧪 **Testing Library** - Tests centrés sur l'utilisateur
- ✨ **ESLint + Prettier** - Linting et formatting automatique
- 🐶 **Husky** - Git hooks pour qualité du code
- 📚 **VitePress** - Documentation utilisateur
- 📖 **TypeDoc** - Documentation API générée automatiquement
- 🔄 **GitHub Actions** - CI/CD automatisé

## 📋 Prérequis

- Node.js 18+ 
- npm, yarn ou pnpm

## 🚀 Démarrage Rapide

### Installation

```bash
# Cloner le template
git clone https://github.com/yourusername/vue3-tsx-template.git my-project
cd my-project

# Installer les dépendances
npm install

# Initialiser Husky
npm run prepare

# Lancer le serveur de développement
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 📜 Scripts Disponibles

### Développement

```bash
npm run dev          # Lance le serveur de développement
npm run build        # Build de production
npm run preview      # Preview du build de production
```

### Tests

```bash
npm run test         # Lance tous les tests
npm run test:watch   # Tests en mode watch
npm run test:ui      # Interface UI pour les tests
npm run test:coverage # Génère le rapport de couverture
```

### Qualité de Code

```bash
npm run lint         # Vérifie le linting
npm run lint:fix     # Corrige automatiquement les erreurs
npm run format       # Formate le code avec Prettier
npm run format:check # Vérifie le formatage
npm run typecheck    # Vérifie les types TypeScript
```

### Documentation

```bash
npm run docs:dev     # Lance la doc en mode dev
npm run docs:build   # Build la documentation
npm run docs:preview # Preview de la documentation
npm run docs:api     # Génère la doc API avec TypeDoc
```

## 📁 Structure du Projet

```
vue3-tsx-template/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI
├── .husky/
│   └── pre-commit              # Git hook pre-commit
├── docs/                       # Documentation VitePress
│   ├── .vitepress/
│   │   └── config.ts
│   ├── guide/
│   │   ├── installation.md
│   │   ├── configuration.md
│   │   ├── components.md
│   │   ├── state.md
│   │   ├── routing.md
│   │   └── testing.md
│   └── index.md
├── src/
│   ├── components/             # Composants réutilisables
│   │   ├── Counter.tsx
│   │   └── HelloWorld.tsx
│   ├── pages/                  # Pages/Routes
│   │   ├── Home.tsx
│   │   ├── About.tsx
│   │   └── NotFound.tsx
│   ├── router/                 # Configuration Vue Router
│   │   └── index.ts
│   ├── store/                  # Stores Pinia
│   │   └── index.ts
│   ├── App.tsx                 # Composant root
│   ├── main.tsx                # Point d'entrée
│   └── style.css               # Styles globaux + Tailwind
├── tests/                      # Tests unitaires
│   ├── components/
│   │   ├── Counter.spec.ts
│   │   └── HelloWorld.spec.ts
│   └── store/
│       └── counter.spec.ts
├── .eslintrc.cjs               # Configuration ESLint
├── .prettierrc                 # Configuration Prettier
├── index.html                  # Template HTML
├── package.json                # Dépendances et scripts
├── postcss.config.js           # Configuration PostCSS
├── tailwind.config.js          # Configuration Tailwind
├── tsconfig.json               # Configuration TypeScript
├── typedoc.json                # Configuration TypeDoc
├── vite.config.ts              # Configuration Vite
└── vitest.config.ts            # Configuration Vitest
```

## 🔧 Configuration

### Variables d'environnement

Créez un fichier `.env` à la racine :

```env
VITE_API_URL=https://api.example.com
VITE_APP_TITLE=My App
```

Accès dans le code :

```typescript
const apiUrl = import.meta.env.VITE_API_URL
```

### Alias de chemins

L'alias `@` pointe vers `src/` :

```typescript
import MyComponent from '@/components/MyComponent'
import { useCounterStore } from '@/store'
```

## 📚 Documentation

La documentation complète est disponible dans le dossier `docs/` et peut être consultée en lançant :

```bash
npm run docs:dev
```

- **Guide d'installation** : Configuration initiale
- **Guide des composants** : Comment créer des composants TSX
- **State management** : Utilisation de Pinia
- **Routing** : Configuration de Vue Router
- **Tests** : Écrire et lancer des tests

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

### Workflow de contribution

1. Fork le projet
2. Créez votre branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

### Standards de code

- Suivez les règles ESLint configurées
- Écrivez des tests pour les nouvelles fonctionnalités
- Documentez votre code avec JSDoc
- Utilisez des commits conventionnels