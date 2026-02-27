# ScriptAI

**AI-powered TikTok script generator** — describe your idea, pick your niche, get a complete structured script in seconds.

## Features

- 🎣 **Structured scripts** — Hook, Story/Development, Value/Insight, CTA
- ⚡ **Streaming AI** — text appears word by word in real time
- 📋 **One-click copy** — copy full script or individual sections
- 🕐 **History drawer** — last 5 generated scripts saved locally
- 📱 **Fully responsive** — mobile-first design
- 🎨 **Dark UI** — glass morphism cards, gradient accents

## Local setup

1. Clone the repo
2. Navigate to the `scriptai/` directory
3. Run `npm install`
4. Copy `.env.example` to `.env.local` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=your_key_here
   ```
5. Run `npm run dev`
6. Open http://localhost:3000

## Deploy to Vercel

1. Push to GitHub
2. Import repo in Vercel dashboard
3. Set the root directory to `scriptai/`
4. Add environment variable: `ANTHROPIC_API_KEY`
5. Deploy — done.

## Tech stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **AI**: Anthropic SDK — Claude Haiku model
- **Deployment**: Vercel-ready

## Project structure

```
scriptai/
├── app/
│   ├── layout.tsx          # Root layout with SEO meta tags
│   ├── page.tsx            # Main page with state management
│   ├── globals.css         # Global styles + animations
│   └── api/
│       └── generate/
│           └── route.ts    # Streaming API route
├── components/
│   ├── ScriptForm.tsx      # Input form component
│   ├── ScriptOutput.tsx    # Output cards + history drawer
│   └── NicheSelector.tsx   # Niche dropdown component
├── lib/
│   └── prompts.ts          # System + user prompt builders
├── .env.example
├── vercel.json
└── package.json
```
