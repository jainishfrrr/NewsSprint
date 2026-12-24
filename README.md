# NewsSprint – Smart News Discovery Platform

NewsSprint is a modern, guest-first news discovery platform built with React and Express.js. It helps users explore trending stories, search news across categories and countries, save articles, personalize their reading experience, and understand stories through AI-powered summaries.

The application focuses on making everyday news reading simple, organized, and accessible through a clean, responsive interface.

## ✨ Features

- **Advanced Search** – Find news articles by keywords and topics.
- **Trending News** – Discover trending stories using NewsSprint's own ranking algorithm.
- **Personalized Feed** – Explore articles based on selected interests.
- **Bookmarks & Read Later** – Save articles and revisit them anytime.
- **AI News Summarizer** – Generate quick summaries, key points, and detailed explanations.
- **Country-Based News** – Browse news from different countries.
- **Category Browsing** – Explore World, Business, Technology, Sports, Entertainment, Science, Health, and more.
- **Dark & Light Mode** – Switch between comfortable reading themes.
- **Reading Statistics** – Track reading activity and engagement.
- **Breaking News Notifications** – Receive in-app updates while the application is open.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| React Router | Application navigation |
| Bootstrap 5 | Responsive UI |
| JavaScript | Application logic |
| Node.js | Backend runtime |
| Express.js | REST API |
| GNews API | News data provider |
| AI-compatible API | Article summarization |
| LocalStorage | Guest preferences and bookmarks |

## 📸 Screenshots

Add your actual application screenshots here.

## 🚀 Getting Started

### Prerequisites

- Node.js 20.12 or newer
- npm
- GNews API key
- Optional: API key for an OpenAI-compatible AI provider

### 1. Clone the repository

```bash
git clone https://github.com/jainishfrrr/NewsSprint.git
cd NewsSprint
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create your local environment file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your API credentials:

```env
GNEWS_API_KEY=your_gnews_api_key

AI_API_KEY=your_ai_api_key
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=your_model_name
```

AI configuration is optional. Use the base URL and model supported by your chosen provider.

**Important:** Never upload your `.env` file or expose API credentials in frontend code.

### 4. Run the application

Open two separate terminals.

**Terminal 1 – Backend**
```bash
npm run server
```

**Terminal 2 – Frontend**
```bash
npm start
```

Open the application:

- Frontend: http://localhost:3000
- Backend: http://localhost:5050
- Health check: http://localhost:5050/api/health

### 5. Production mode

```bash
npm run serve
```

This builds the frontend and serves the application and API through one Node.js process.

**Note:** NewsSprint requires a Node.js hosting environment. Static-only hosting will not provide backend news services.

## ⚙️ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GNEWS_API_KEY` | Yes | GNews API credentials |
| `AI_API_KEY` | Optional | AI provider API key |
| `AI_BASE_URL` | Optional | AI-compatible API endpoint |
| `AI_MODEL` | Optional | AI model name |
| `API_PORT` | No | Backend port (default: 5050) |
| `NEWS_CACHE_MINUTES` | No | News cache duration |
| `GNEWS_MIN_INTERVAL_MS` | No | Minimum interval between requests |

## 🧪 Testing

Run frontend tests:

```bash
npm test
```

Run backend tests:

```bash
npm run test:server
```

## 📁 Project Structure

```text
NewsSprint/
├── public/
├── server/
│   ├── ai.js
│   ├── app.js
│   ├── config.js
│   ├── gnews.js
│   └── index.js
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   └── utils/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## ⚠️ Limitations

- GNews free-plan usage is subject to its request limits, delays, and content restrictions.
- Trending scores are calculated internally using coverage and freshness, not global popularity data.
- Popularity counts are stored in server memory and reset when the server restarts.
- AI summaries use available article headlines, descriptions, and excerpts rather than guaranteed full article text.
- Notifications are checked while the application is open; background push notifications are not implemented.
- Guest preferences, bookmarks, and reading statistics are stored in browser LocalStorage and do not synchronize across devices.
- Shared article links depend on the server's in-memory article cache.

## 🔐 Security

- API credentials are managed through server-side environment variables.
- `.env` is excluded from Git using `.gitignore`.
- Never commit real API keys or private credentials.
- Previously exposed API credentials should be rotated.

## 👨‍💻 Author

**Jainish Patel**

Computer Engineering Student | Full-Stack Developer

- GitHub: [@jainishfrrr](https://github.com/jainishfrrr)
- Project: [NewsSprint](https://github.com/jainishfrrr/NewsSprint)

---

⭐ If you find this project interesting, consider giving it a star!

**Built with curiosity and a passion for technology.**
