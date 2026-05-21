# 🎮 GameGain — Site de mini-jeux monétisés

> Mini-jeux gratuits avec pub avant chaque partie. Streak, classement, défis quotidiens.

---

## 🚀 Déploiement en 4 étapes

### Étape 1 — Supabase (base de données)

1. Va sur [supabase.com](https://supabase.com) et crée un compte gratuit
2. Crée un nouveau projet
3. Va dans **SQL Editor** → colle tout le contenu de `supabase_schema.sql` → clique **Run**
4. Va dans **Settings → API** et copie :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Étape 2 — Variables d'environnement

```bash
cp .env.example .env.local
```

Remplis les clés Supabase dans `.env.local`.

### Étape 3 — GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TON_USERNAME/gamegain.git
git push -u origin main
```

### Étape 4 — Vercel

1. Va sur [vercel.com](https://vercel.com) → "Add New Project"
2. Importe ton repo GitHub
3. Ajoute les variables d'environnement
4. Clique **Deploy** 🎉

---

## 💰 Ajouter Google AdSense

### 1. Dans `pages/_app.js` — remplace le commentaire par :

```jsx
<script
  async
  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
  crossOrigin="anonymous"
/>
```

### 2. Dans `components/AdBanner.js` — remplace le bloc pub par :

```jsx
<ins className="adsbygoogle"
  style={{ display: 'block', width: '100%', height: 200 }}
  data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
  data-ad-slot="XXXXXXXXXX"
  data-ad-format="auto"
/>
```

### 3. Dans `pages/game/[id].js` — remplace la bannière bas de page par :

```jsx
<ins className="adsbygoogle"
  style={{ display: 'block', width: '100%', height: 90 }}
  data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
  data-ad-slot="XXXXXXXXXX"
  data-ad-format="auto"
/>
```

---

## 🛠 Développement local

```bash
npm install
npm run dev
# Ouvre http://localhost:3000
```

---

## 📁 Structure du projet

```
gamegain/
├── pages/
│   ├── index.js          ← Accueil (lobby + classement + streak)
│   ├── login.js          ← Connexion
│   ├── register.js       ← Inscription
│   └── game/
│       └── [id].js       ← Page de jeu dynamique
├── components/
│   ├── Navbar.js         ← Navigation
│   ├── AdBanner.js       ← Pub countdown 8 secondes
│   ├── SnakeGame.js      ← Jeu Snake
│   ├── ReflexGame.js     ← Jeu Reflex
│   └── MemoryGame.js     ← Jeu Memory
├── lib/
│   └── supabase.js       ← Client Supabase
├── styles/
│   └── globals.css       ← Styles globaux dark theme
├── supabase_schema.sql   ← Schéma base de données
└── .env.example          ← Template variables d'env
```

---

## 💡 Prochaines fonctionnalités

- [ ] Tournois hebdomadaires avec prizes
- [ ] Système de niveaux (XP + rang)
- [ ] Notifications push (streak menacé)
- [ ] Partage score sur réseaux sociaux
- [ ] Nouveaux jeux (Tetris, 2048, Pong)
- [ ] Récompenses PayPal pour le top 3
