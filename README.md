# ⚡ Neon Tic Tac Toe — Beat the Bot

A full-stack Tic Tac Toe game where you play against an AI opponent across **three difficulty levels** (Easy, Intermediate, Expert). The Expert bot uses the **minimax algorithm** and is mathematically unbeatable. Built with a React frontend, an Express + MySQL backend, and a neon glassmorphism UI.

---

## ✨ Features

- **Player vs Bot** with three AI levels:
  - **Easy** — random legal moves
  - **Intermediate** — random opening, then perfect minimax
  - **Expert** — full minimax, never loses
- **User accounts** — pick a callsign; stats persist in MySQL (register-or-login in one step, no duplicate users)
- **Score tracking** — wins / losses / draws / total score per player
- **Leaderboard** — top players ranked by score
- **Match history** — your recent games with difficulty + result
- **Polished UI** — glassmorphism panels, neon glow, animated moves, glowing winning line, "Bot Thinking…" animation, toast notifications, fully responsive
- **Session persistence** — `localStorage` keeps you logged in across refreshes
- **Restart game**, **reset stats**, and **difficulty switching** controls

---

## 🧰 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, React Router, Vite        |
| HTTP client | Axios                               |
| Styling     | HTML5 + modern CSS3 (Flexbox/Grid)  |
| Backend     | Node.js, Express                    |
| Database    | MySQL (via `mysql2`)                |
| Config      | dotenv, CORS, nodemon               |
| AI          | Minimax (depth-aware, client-side)  |

---

## 📁 Project Structure

```
tic-tac-toe/
├── frontend/
│   ├── src/
│   │   ├── components/   # Board, Cell, Scoreboard, DifficultySelector, Toast
│   │   ├── pages/        # Register, Game, Leaderboard
│   │   ├── styles/       # index, register, game, board, leaderboard CSS
│   │   ├── services/     # api.js (Axios wrapper)
│   │   ├── utils/        # gameLogic.js, ai.js (minimax)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── config/           # db.js (MySQL pool)
│   ├── routes/           # userRoutes, gameRoutes
│   ├── controllers/      # userController, gameController
│   ├── models/           # userModel, matchModel
│   ├── middleware/       # validate, errorHandler
│   ├── database/         # schema.sql
│   ├── server.js
│   └── package.json
│
├── README.md
└── package.json
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** 18+ and npm
- **MySQL** 8+ running locally (or a remote MySQL instance)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd tic-tac-toe
```

### 2. Set up the database

Run the schema (creates the `tictactoe` database and tables):

```bash
mysql -u root -p < backend/database/schema.sql
```

> Or paste `backend/database/schema.sql` into MySQL Workbench / phpMyAdmin and run it.

### 3. Configure & start the backend

```bash
cd backend
cp .env.example .env      # then edit .env with your MySQL credentials
npm install
npm run dev               # starts on http://localhost:5000
```

`.env` values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=tictactoe
```

### 4. Configure & start the frontend

In a **second terminal**:

```bash
cd frontend
cp .env.example .env      # default points at http://localhost:5000/api
npm install
npm run dev               # starts on http://localhost:3000
```

Open **http://localhost:3000** and play.

> Shortcut from the repo root: `npm run install:all` installs both, then run `npm run dev:backend` and `npm run dev:frontend` in two terminals.

---

## 🔌 API Routes

### User
| Method | Endpoint                          | Description                              |
|--------|-----------------------------------|------------------------------------------|
| POST   | `/api/register`                   | Create a player or fetch the existing one |
| GET    | `/api/player/:username`           | Get one player's stats                   |
| POST   | `/api/player/:username/reset`     | Reset a player's stats to zero           |

### Game
| Method | Endpoint                  | Description                                   |
|--------|---------------------------|-----------------------------------------------|
| POST   | `/api/game/result`        | Record a finished game (logs match + stats)   |
| GET    | `/api/leaderboard`        | Top players by score                          |
| GET    | `/api/matches/:username`  | A player's recent match history               |

**Example — record a result:**
```json
POST /api/game/result
{
  "username": "neo_92",
  "difficulty": "expert",
  "result": "draw"
}
```

Scoring: **win = +3**, **draw = +1**, **loss = 0**.

---

## 🧠 How the Minimax AI Works

The bot scores every possible end-state from its own perspective:

- Bot wins → `+10`
- Human wins → `-10`
- Draw → `0`

It then recursively assumes **both players play optimally**: the bot maximises the score on its turn, and assumes the human minimises it on theirs. The recursion depth is subtracted from wins (prefer winning **sooner**) and added to losses (prefer losing **later**), which naturally produces blocking behaviour. See `frontend/src/utils/ai.js`.

The Expert bot was verified to **never lose** across 3,000+ randomized simulated games.

---

## 🖼️ Screenshots

> Add screenshots here after running locally.

| Register | Game (Expert) | Leaderboard |
|----------|---------------|-------------|
| _screenshot_ | _screenshot_ | _screenshot_ |

---

## 🔐 Security & Best Practices

- Credentials in environment variables via `dotenv` (never committed — see `.gitignore`)
- Parameterised SQL queries (`mysql2`) to prevent SQL injection
- Input validation middleware on every write endpoint
- Centralised error handling
- Clean separation of concerns: routes → controllers → models
- `async/await` throughout

---

## 🗂️ GitHub Deployment

```bash
git init
git add .
git commit -m "Initial commit: full-stack tic tac toe"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

The `.gitignore` already excludes `node_modules/`, build output, and **all `.env` files** (while keeping `.env.example`). Commit in small, descriptive steps (e.g. `feat: add minimax expert bot`, `fix: block clicks during bot turn`).

---

## 📄 License

MIT — free to use, modify, and learn from.
