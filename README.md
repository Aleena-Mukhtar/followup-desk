# Follow-up desk

A short follow-up list you can talk to. Ask who has been waiting longest, then ask it to book a callback.
It is built with [AI Connect](https://github.com/tensorpass/aiconnect), so answers run on the visitor's own AI account
and the site holds no model API key.

## Run it

You need Node.js 22.18 or later.

```bash
npm install
npm start
```

Open http://localhost:3000, then connect an AI account from the chat (AI Wallet, or an OpenRouter sign in).

## How it works

- `src/mcp.ts` is an MCP server with two tools. `list_waiting` only reads, so it runs straight away.
  `book_callback` changes data, so the chat shows an approval card first.
- `src/followups.ts` holds the rules. A booking with an unknown person, an impossible date or a past date is refused
  with a message the model can act on.
- `public/index.html` adds the chat with one script tag and one element.
- `src/security.ts` holds the safety rules below.

All names and notes are invented. The list is kept in memory and resets when the server restarts.

## Safety

- The server listens on this computer only, and refuses other host names and other websites.
- A content security policy allows scripts from this server only, and nothing may frame the page.
- The chat library is installed at an exact version instead of loading from a CDN.
- The approval card is a check in the browser. A real product would also verify approval on the server.

```bash
npm test
npm run typecheck
```

No credit on OpenRouter? Open `http://localhost:3000/?free` to answer with free models.
