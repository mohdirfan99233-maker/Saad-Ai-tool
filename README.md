# SAAD AI EDU — Version 2.0

## What works
- Responsive Class 6–10 learning dashboard
- Hindi/English preference, subject and chapter context
- AI tutor backend using the OpenAI Responses API
- Optional question-photo input (JPG/PNG/WEBP, max 5 MB in the browser)
- Five-question interactive MCQ practice quiz

## Run locally
1. Install Node.js 20 or newer.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. A parent/guardian or trusted adult should configure a valid API key privately in `.env`. Do not paste API keys into chat or browser code. API usage may cost money.
5. Run `npm start`.
6. Open `http://localhost:3000`.

Without a server API key, the dashboard and quiz still load, but live AI chat/photo solving will return a setup message.

## Important before public launch
This is a development prototype, not a production service. It has no student accounts, database, parental consent workflow, abuse monitoring, rate limiting, or production-grade privacy review. Do not collect children's personal information. Add authentication, request limits, monitoring, consent and privacy notices, teacher review, and secure hosting before inviting students. Keep all API keys on the server. Never deploy `.env`.

## AI integration
The backend calls `POST /v1/responses`, sends the selected class/subject/language context, and uses image input for uploaded question photos. The model can be changed using `OPENAI_MODEL`.
