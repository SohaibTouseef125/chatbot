# AI Chatbot

A modern, production-ready AI Chatbot with real-time streaming, built with Next.js 15 and FastAPI.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Python, FastAPI, SQLAlchemy (async), PostgreSQL
- **AI:** OpenAI API / Gemini API
- **Auth:** JWT (bcrypt + python-jose)

## Project Structure

```
chatbot/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Configuration & env vars
│   │   ├── database.py          # SQLAlchemy async setup
│   │   ├── dependencies.py      # Auth dependencies
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routers/             # API routes
│   │   └── services/            # Business logic
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages
│   │   ├── components/          # React components
│   │   ├── lib/                 # API client & utils
│   │   ├── store/               # Auth & theme context
│   │   └── types/               # TypeScript types
│   ├── package.json
│   └── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL
- OpenAI API key or Gemini API key

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Start the server:

```bash
uvicorn app.main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`.

### Frontend Setup

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/chat/conversations` | List conversations |
| POST | `/api/chat/conversations` | Create conversation |
| GET | `/api/chat/conversations/:id` | Get conversation with messages |
| PATCH | `/api/chat/conversations/:id` | Rename conversation |
| DELETE | `/api/chat/conversations/:id` | Delete conversation |
| POST | `/api/chat/conversations/:id/messages` | Send message (streaming) |
| GET | `/api/chat/conversations/:id/messages` | Get messages |

## Features

- User registration & JWT authentication
- Multiple chat conversations with CRUD
- Real-time AI streaming responses (OpenAI / Gemini)
- Markdown rendering with code syntax highlighting
- Copy & regenerate responses
- Dark/light theme toggle
- Collapsible sidebar
- Responsive design
- Error handling & loading states
