# Watch Therapy 🍿

A cinematic, therapist-style movie recommendation app.

## Features
- 10-step "Therapy Session" interface
- Cinematic glassmorphism UI
- TMDB API integration (with smart Fallback)
- "Prescription" result cards
- Save for later functionality

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root:
   ```
   TMDB_API_KEY=your_tmdb_api_key_here
   ```
   *Note: If no key is provided, the app uses a built-in fallback list for demonstration.*

3. **Run Development Server**
   ```bash
   npm run dev
   ```

## Structure
- `app/`: Next.js App Router pages and API routes.
- `components/`: UI components (TherapyLayout, QuestionScreen, etc).
- `lib/`: Business logic, types, and TMDB helper.

## Tech Stack
- Next.js 16
- Tailwind CSS
- Framer Motion
- TypeScript
