# STELLAR — AI Interest Community

## Run locally
1. Install Node.js (18 or newer).
2. Open a terminal in this project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Add your OpenAI API key to `.env`.
6. Run `npm start`.
7. Open http://localhost:3000

## AI configuration
The default model is `gpt-4.1-mini`. You can change `OPENAI_MODEL` in `.env` to another model available to your API account.

Never put your API key in `public/index.html` or any browser-side JavaScript.

## Included
- Animated two-star welcome screen and JOIN flash transition
- Sign-in/create-profile prototype
- Interest discovery with distinct SVG outline icons
- Create-room flow
- AI room conversations through the OpenAI Responses API
- Six distinct AI character personalities

## Important limitations
- The sign-in/profile screen is a local prototype, not secure production authentication.
- Rooms and chat history are held in the browser session; there is no shared database.
- Each participant is AI, not a real person.
- API usage may incur charges. Keep the API key private and have an adult manage billing.
