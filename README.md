# ⧗ ChronoVault — Digital Time Capsule

> Write encrypted messages to your future self. Seal them today, unlock them when their time comes.

**🌐 Live demo:** https://spookyonion8878.github.io/chronovault/

ChronoVault is an **offline-first** web app where you compose a message, choose a future unlock date, and optionally encrypt it with a passphrase (AES-256-GCM via the native Web Crypto API). The capsule stays **sealed** — with a live countdown — until the unlock moment arrives. No servers, no accounts, no tracking: everything lives in your browser.

Built with **React 18 + Vite + React Router**, fully tested with **Vitest**, and shipped with Docker.

---

## ✨ Why it's different

Most "note apps" let you read your notes instantly. ChronoVault deliberately **locks** them across time. It turns writing into a small ritual of trust between your present and future self — a letter you *can't* peek at until the date you promised.

- 🔐 **Real encryption** — PBKDF2 (150k iterations) + AES-256-GCM. Forget the passphrase and the capsule is gone forever (by design).
- ⏳ **Time-locked** — capsules cannot be opened before their unlock date. Live per-second countdown.
- 📷 **Photo attachments** — attach a photo to a capsule; it's downscaled, compressed, and encrypted together with your message.
- 🔔 **Unlock reminders** — opt in to a browser notification that fires the moment a capsule unlocks (while the app is open).
- 😌 **Mood & tags** — capture how you felt and categorize your capsules.
- 📊 **Insights** — mood distribution and top tags across your whole vault.
- 💾 **Backup / restore** — export & import your entire vault as JSON.
- 🌙 **Dark / light themes** + reduce-motion accessibility toggle.
- 📱 **Responsive** — works on desktop and mobile.

---

## 🗂️ Features by page

| Page | Route | What it does |
|------|-------|--------------|
| Dashboard | `/` | Overview stats, "opening soon", recent capsules |
| New Capsule | `/create` | Write, pick mood/tags/unlock date, encrypt & seal |
| Timeline | `/timeline` | Search, filter (sealed/unlocked), sort all capsules |
| Capsule Detail | `/capsule/:id` | Countdown, passphrase unlock, reveal, delete |
| Insights | `/stats` | Mood + tag analytics with bar charts |
| Settings | `/settings` | Profile, theme, motion, export/import backup |
| About | `/about` | How it works, privacy, tech stack |
| 404 | `*` | Friendly not-found page |

---

## 🚀 Quick start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template (optional; app runs fine without it)
cp .env.example .env

# 3. Start the dev server
npm run dev
# → http://localhost:5173

# 4. Run the test suite
npm test

# 5. Production build + preview
npm run build
npm run preview   # → http://localhost:4173
```

> Requires **Node.js 18+** (developed on Node 24).

---

## 🚀 Deploy to GitHub Pages

This repo ships with `.github/workflows/deploy.yml`. On every push to `main` it runs tests, builds with the correct base path (`/<repo>/`), and publishes to GitHub Pages automatically.

One-time setup: **Repo → Settings → Pages → Build and deployment → Source = GitHub Actions**. The SPA works on hard-refresh via a `404.html` redirect trick (see `public/404.html`).

---

## 🐳 Docker

```bash
# Production (nginx serving the built SPA) → http://localhost:8080
docker compose up --build

# Or hot-reload dev server in a container → http://localhost:5173
docker compose --profile dev up chronovault-dev
```

---

## 📁 Project structure

```
chronovault/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # Navigation
│   │   ├── CapsuleCard.jsx      # Capsule preview card
│   │   ├── Countdown.jsx        # Live ticking countdown
│   │   └── StatCard.jsx         # Stat tile
│   ├── context/
│   │   └── VaultContext.jsx     # Global state (capsules + settings)
│   ├── lib/
│   │   ├── crypto.js            # PBKDF2 + AES-GCM encryption
│   │   ├── dates.js             # Countdown & date formatting
│   │   ├── storage.js           # localStorage persistence + backup
│   │   ├── capsule.js           # Domain model + statistics
│   │   └── __tests__/           # Vitest unit tests
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── CreateCapsule.jsx
│   │   ├── Timeline.jsx
│   │   ├── CapsuleDetail.jsx
│   │   ├── Stats.jsx
│   │   ├── Settings.jsx
│   │   ├── About.jsx
│   │   └── NotFound.jsx
│   ├── styles/
│   │   └── index.css            # Design system (CSS variables)
│   ├── App.jsx                  # Router
│   ├── main.jsx                 # Entry point
│   └── setupTests.js
├── .env.example
├── .eslintrc.cjs
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── index.html
├── package.json
├── vite.config.js
├── LICENSE
└── README.md
```

---

## 🔐 How the encryption works

1. You type a message and a passphrase.
2. A random 16-byte **salt** and 12-byte **IV** are generated.
3. **PBKDF2-SHA256** (150,000 iterations) derives a 256-bit AES key from your passphrase + salt.
4. **AES-256-GCM** encrypts the message (authenticated encryption).
5. Only `{ salt, iv, ciphertext }` (all base64) are stored — never the passphrase or plaintext.
6. On unlock day, you re-enter the passphrase; the same key is re-derived and the GCM auth tag verifies correctness. A wrong passphrase fails to decrypt.

> **⚠️ There is no recovery.** If you forget the passphrase, the capsule cannot be opened. That's the point of a vault.

---

## 🧪 Testing

```bash
npm test          # run once
npm run test:watch
```

Unit tests cover the crypto round-trip, date/countdown logic, and capsule domain/statistics helpers.

---

## 🛠️ Tech stack

- **React 18** — UI
- **Vite 5** — dev server & build
- **React Router 6** — client-side routing
- **Web Crypto API** — encryption (no crypto dependency)
- **Vitest + Testing Library** — tests
- **ESLint** — linting
- **Docker + nginx** — deployment

---

## 🗺️ Roadmap ideas

- Email/notification reminder when a capsule unlocks
- Attach images/audio to a capsule
- Shared capsules (send to a friend, unlock together)
- Optional cloud sync with end-to-end encryption

---

## 🔒 Security notes (for production)

This is a client-side, offline-first personal app. If you extend it into a hosted/multi-user product, consider: a passphrase strength meter, rate-limiting decryption attempts, a Content-Security-Policy header, and Subresource Integrity for any CDN assets.

---

## 📄 License

[MIT](./LICENSE) — do anything you like, no warranty.
