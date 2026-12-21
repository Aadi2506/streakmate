# StreakMates — Student Focus & Habit Companion (MERN Stack)

StreakMates is a private, student-first accountability and focus platform converted cleanly into the **MERN Stack** (plain JavaScript `.js` / `.jsx`):

- **M — MongoDB Atlas** (Mongoose v8 ODM)
- **E — Express.js** (v4 REST API)
- **R — React 18** (Vite + Tailwind CSS + React Router v6)
- **N — Node.js** (ES Modules)

---

## 📁 Project Structure

```text
nodevember/
├── package.json              # Root scripts to run server & client together
├── server/                   # Express + Mongoose + Node.js backend (port 5000)
│   ├── .env.example          # Environment template
│   ├── .env                  # Your local secrets (gitignored)
│   ├── package.json
│   └── src/
│       ├── index.js          # Server entry point
│       ├── app.js            # Express app (helmet, cors, cookies, csrf, routes)
│       ├── config/           # env validation & MongoDB connection
│       ├── models/           # 11 Mongoose models (User, Goal, Streak, CheckIn, Friendship, Challenge, etc.)
│       ├── middleware/       # JWT auth & CSRF origin middleware
│       ├── routes/           # REST API routers (/api/*)
│       ├── utils/            # Errors, bcrypt, jose JWT, cookies, dates, duel rules, rate limit
│       └── scripts/seed.js   # Demo data seed script
└── client/                   # React + Vite + Tailwind frontend (port 5173)
    ├── index.html
    ├── vite.config.js        # Proxies /api -> http://localhost:5000
    ├── tailwind.config.js
    ├── public/               # icon.png, manifest.json, robots.txt
    └── src/
        ├── App.jsx           # React Router routes & protected layouts
        ├── context/          # AppContext & ThemeContext
        ├── lib/              # API client, streak levels, audio, confetti, mapper
        ├── components/       # UI components (Header, ChallengeTab, FriendsTab, modals, etc.)
        └── pages/            # All app pages (Landing, Login, Register, Dashboard, Duels, Friends, etc.)
```

---

## 🗄️ Step-by-Step MongoDB Atlas Database Setup

1. **Create a MongoDB Atlas Account**
   - Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and sign up (or log in).

2. **Create a Free Cluster (M0 Sandbox)**
   - Click **Create** (or **Build a Database**).
   - Select **M0 Free** tier, choose a nearby cloud region (e.g., AWS Mumbai `ap-south-1` or Singapore `ap-southeast-1`), and name it `streakmates`.
   - Click **Create Deployment**.

3. **Create a Database User**
   - In the left sidebar, go to **Security → Database Access → Add New Database User**.
   - Choose **Password** authentication.
   - Enter a username (e.g., `streakmates_admin`) and generate/save a strong password.
   - Under **Built-in Role**, select **Read and write to any database**.
   - Click **Add User**.

4. **Allow Network Access (IP Whitelist)**
   - In the left sidebar, go to **Security → Network Access → Add IP Address**.
   - For local development/demos, click **Allow Access from Anywhere** (`0.0.0.0/0`), or click **Add Current IP Address** for stricter security.
   - Click **Confirm**.

5. **Get Your Connection String**
   - Go to **Deployment → Database** and click **Connect** on your cluster.
   - Choose **Drivers** → Driver: **Node.js**.
   - Copy the `mongodb+srv://...` connection string. It looks like:
     ```
     mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
     ```
   - Add `/streakmates` before the `?` query string:
     ```
     mongodb+srv://streakmates_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/streakmates?retryWrites=true&w=majority
     ```
   - *(Tip: If your password contains special characters like `@`, `#`, `$`, or `:`, URL-encode them first.)*

6. **Paste the URI into `server/.env`**
   - Open `server/.env` (or copy `server/.env.example` to `server/.env`).
   - Replace `MONGODB_URI` with your real Atlas URI.
   - Keep `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` at least 32 characters long.

7. **Install Dependencies, Seed Demo Data & Run**
   ```bash
   npm run install:all
   npm run seed
   npm run dev
   ```
   - **Frontend (React/Vite):** `http://localhost:5173`
   - **Backend (Express API):** `http://localhost:5000`
   - **Health Check:** `http://localhost:5000/api/health`

8. **Verify Your Data in Atlas**
   - Open **Database → Browse Collections** in MongoDB Atlas.
   - You will see the `streakmates` database with collections: `users`, `goals`, `streaks`, `friendships`, `challenges`, `challengeresults`, `challengereports`, `pointsledgers`, etc.

### Demo Accounts (after `npm run seed`)
| Email | Password | Role |
|---|---|---|
| `aman@college.edu` | `Password123!` | USER |
| `rohit@college.edu` | `Password123!` | USER |
| `karan@college.edu` | `Password123!` | USER |
| `admin@streakmates.app` | `AdminSecure123!` | ADMIN |

---

## 🛠️ Available Scripts

| Command | Description |
|---|---|
| `npm run install:all` | Install dependencies for root, `server/`, and `client/` |
| `npm run dev` | Run Express backend (`:5000`) and React/Vite frontend (`:5173`) concurrently |
| `npm run dev:server` | Run only the Express API server with nodemon |
| `npm run dev:client` | Run only the React/Vite dev server |
| `npm run build` | Build production React bundle into `client/dist/` |
| `npm run start` | Start production Express API server |
| `npm run seed` | Seed MongoDB with demo users, friendships, completed duel, and points ledger |

---

## 🔐 Security Notes
- Never commit `server/.env` to Git.
- Virtual points only — zero real-money gambling.
- Uses `bcrypt` (cost 12), `httpOnly` JWT access/refresh cookies with token family rotation, CSRF origin validation, Helmet security headers, and Zod input validation.
