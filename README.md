# Insta Insights

A lightweight website that scans Instagram-related sources and answers questions based on the latest updates.

## Requirements
- Node.js 18+ (for built-in `fetch`).

## Setup
1. Install dependencies:

```bash
npm install
```

2. (Optional) Copy `.env.example` to `.env` and fill in any settings you want:

```bash
copy .env.example .env
```

3. Run the server:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Notes
- The app fetches official sources every 15 minutes.
- To enable richer answers with citations, set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`). The app uses the Responses API.
- To enable alerts, set `ALERTS_ENABLED=true` and configure Slack and/or SMTP settings.
