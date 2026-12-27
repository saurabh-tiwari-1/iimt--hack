# StudyGenie AI Tutor API

A Node.js and Express backend prototype that uses the Google Gemini API to generate learning-level-aware explanations for students.

> **Repository scope:** This repository currently contains the API server and API test script only. It does not include the browser frontend. Configure your frontend origin through `CORS_ORIGINS` before calling the API from a browser.

## Features

- AI tutor endpoint with learning levels for Classes 6–12 and JEE.
- Conversation history support.
- Input validation and bounded request payloads.
- Configurable CORS origin allowlist.
- Health-check endpoint.
- Uses the supported Gemini 3.8 Flash model.

## Requirements

- Node.js 18+
- npm
- Google Gemini API key

## Setup

```bash
git clone https://github.com/saurabh-tiwari-1/iimt--hack.git
cd iimt--hack
npm install
```

Copy `.env.example` to `.env` and configure your API key:

```env
GEMINI_API_KEY=your_google_gemini_api_key
CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500
PORT=3000
```

Never commit the local `.env` file. For deployment, configure these values in your hosting provider's environment settings.

## Run

```bash
npm start
```

The API runs on [http://localhost:3000](http://localhost:3000) by default.

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/chat` | Generate a tutor response |

### Example request

```json
{
  "message": "Explain gravity in simple words.",
  "level": "class8",
  "history": []
}
```

Supported `level` values: `class6`, `class7`, `class8`, `class9`, `class10`, `class11`, `class12`, and `jee`.

The API limits the request body to 64 KB, each message to 4,000 characters, and history to 10 valid messages.

## Test

Start the server, then run this in a second terminal:

```bash
node test-api.js
```

## Security

- Store API credentials in environment variables.
- Configure `CORS_ORIGINS` with only the actual frontend origins.
- Keep the API behind platform-level rate limiting before exposing it publicly.
- Do not put user secrets or private data in conversation history.

## Developer

Saurabh Tiwari  
[GitHub profile](https://github.com/saurabh-tiwari-1)
