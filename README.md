# AI Wrapped 2026

> Your ChatGPT and Claude year, unwrapped.

AI Wrapped turns your ChatGPT and Claude chat exports into a Spotify Wrapped style set of shareable cards: how many chats you started, your busiest day, your streaks, the models you leaned on, and more. Everything runs in your browser. Your chats never leave your device.

**Try it: [ai-wrapped-phi.vercel.app](https://ai-wrapped-phi.vercel.app)**

**This is a fork of [ChatGPT Wrapped 2025](https://github.com/meetpateltech/chatgpt-wrapped-2025) by [Meet Patel](https://github.com/meetpateltech).** All the card designs, the analysis engine and the video export are his work. Go give the original a star.

---

## What this fork adds

- **Claude support.** Upload your Claude `conversations.json` and it is read alongside ChatGPT.
- **Both apps in one Wrapped.** Drop your ChatGPT and Claude files together and you get one combined year.
- **Split ChatGPT exports.** Big ChatGPT exports come as `conversations-000.json`, `-001` and so on. Drop all of them at once.
- **2026.** Stats are filtered to the 2026 calendar year. Change `WRAPPED_YEAR` in `lib/config.ts` to use another year.
- Copy on the cards is app-neutral ("AI responded 133 times" instead of naming one app).

One limit: Claude's export does not record which model answered, so Claude chats show up as "Claude" on the model cards.

---

## How to use it

1. **Export your data**
   - ChatGPT: Profile > Settings > Data Controls > Export data
   - Claude: Settings > Privacy > Export data
2. **Download and unzip** the file each app emails you. Find `conversations.json` inside (ChatGPT may split it into `conversations-000.json`, `-001` and so on).
3. **Upload** one file or all of them together, pick Normal (fast) or Detailed (deeper stats), and flick through your cards.
4. **Share.** Save single cards as PNG, download all of them as a ZIP, or export a video.

---

## Run it yourself

Needs Node.js 20+ (or Bun).

```bash
git clone https://github.com/NikJagan/ai-wrapped.git
cd ai-wrapped
npm install        # or: bun install
npm run dev        # or: bun dev
```

Open [http://localhost:3000](http://localhost:3000).

To deploy, set `NEXT_PUBLIC_SITE_URL` to your site's address so the share images point to the right place.

---

## Privacy

The files are read and analysed in your browser. Nothing is uploaded to a server.

---

## Tech stack

Next.js, TypeScript, Tailwind CSS, Framer Motion, shadcn/ui and Fancy Components, FFmpeg.wasm for video export, Phosphor Icons. Same as the original.

---

## Credits and licence

- Original project: [ChatGPT Wrapped 2025](https://github.com/meetpateltech/chatgpt-wrapped-2025) by [Meet Patel](https://github.com/meetpateltech), MIT licence.
- Claude support and 2026 changes: [NikJagan](https://github.com/NikJagan).
- Released under the [MIT Licence](LICENSE). The original copyright notice is kept.

## Disclaimer

An unofficial fan project. Not affiliated with or endorsed by OpenAI or Anthropic.
