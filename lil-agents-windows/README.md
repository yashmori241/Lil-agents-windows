# Lil Agents — Windows

Tiny AI companions that live above your Windows taskbar.

**BIT** and **ZAP** walk back and forth above your taskbar. Click one to open an inline chat with Claude Code (or Gemini, Codex, Copilot). They walk, they think, they vibe.

A Windows port of [lil-agents by Ryan Stephen](https://github.com/ryanstephen/lil-agents) (macOS). MIT License.

---

## Requirements

- Windows 10/11 (64-bit)
- [Node.js 18+](https://nodejs.org)
- At least one supported AI CLI:
  - **Claude Code** (recommended): `npm install -g @anthropic-ai/claude-cli`
  - **Gemini CLI**: `npm install -g @google/gemini-cli`
  - **OpenAI Codex**: `npm install -g @openai/codex`
  - **GitHub Copilot**: `gh extension install github/gh-copilot`

---

## Quick start

```bat
npm install
npm start
```

That's it. BIT and ZAP will appear above your taskbar.

---

## Usage

| Action | What happens |
|---|---|
| **Click** BIT or ZAP | Opens inline AI chat |
| **Right-click** anywhere | Context menu (switch provider, reset position, quit) |
| **⌄ button** in chat | Switch AI provider |
| **↺ button** in chat | Start a fresh session |
| **✕ button** in chat | Close chat |
| **Drag** the top strip | Move the characters |

---

## Build a standalone .exe

```bat
npm install
npm run build
```

Output will be in the `dist/` folder — both an installer and a portable `.exe`.

---

## Supported AI providers

| Provider | Integration |
|---|---|
| Claude Code | ✅ Inline streaming chat (full tool-use support) |
| Gemini CLI | ⚡ Opens in your terminal (external) |
| OpenAI Codex | ⚡ Opens in your terminal (external) |
| GitHub Copilot | ⚡ Opens in your terminal (external) |

> Claude Code is the only provider with full inline chat. The others open Windows Terminal / PowerShell. PR welcome for full inline support!

---

## Privacy

- All conversations go directly through the CLI you have installed
- No data is collected, stored, or sent anywhere by this app
- The app never intercepts or logs your chat content

---

## License

MIT — same as the original lil-agents project.
