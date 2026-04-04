[README.md](https://github.com/user-attachments/files/26480158/README.md)
# 🤖 Lil Agents — Windows AI Desktop Companions

> Tiny AI-powered robot companions that live above your Windows taskbar — click them to chat with Claude Code, Gemini, Codex, or GitHub Copilot instantly.

![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-blue)
![Electron](https://img.shields.io/badge/built%20with-Electron-47848F)
![License](https://img.shields.io/badge/license-MIT-green)
![AI](https://img.shields.io/badge/AI-Claude%20%7C%20Gemini%20%7C%20Codex-purple)

---

## ✨ What is Lil Agents?

**Lil Agents** is a lightweight Windows desktop AI automation tool that places two animated AI agent companions — **Byte** and **Pixel** — directly above your taskbar. Click either one to instantly open an inline AI chat powered by your preferred AI CLI (Claude Code, Gemini, Codex, or GitHub Copilot).

No browser. No switching windows. Just click and chat with your Windows AI agent.

This is a **Windows port** of the original [lil-agents by Ryan Stephen](https://github.com/ryanstephen/lil-agents) (macOS). MIT License.

---

## 🎯 Features

- 🤖 **Two animated AI companions** (Byte & Pixel) that walk and bob above your taskbar
- 💬 **Inline AI chat window** — no need to open a browser or terminal
- ⚡ **Claude Code streaming** — full real-time tool-use and automation support
- 🔄 **Multi-provider support** — switch between Claude, Gemini, Codex, Copilot instantly
- 🧠 **Thinking bubbles** — characters show what they're doing in real time
- 🎨 **Multiple themes** — Midnight, Peach, Cloud, Moss
- 🪟 **Always on top** — lives above all your windows, never in the way
- 🔒 **100% local** — no data collected, no telemetry, no cloud storage

---

## 🚀 Quick Start

### Requirements

- Windows 10/11 (64-bit)
- [Node.js 18+](https://nodejs.org)
- At least one supported AI CLI (see below)

### Installation

```bat
git clone https://github.com/YOUR_USERNAME/lil-agents-windows.git
cd lil-agents-windows
npm install
npm start
```

Byte and Pixel will appear above your Windows taskbar immediately.

---

## 🧠 Supported AI Providers

| Provider | Integration | Install Command |
|---|---|---|
| **Claude Code** ✅ | Inline streaming chat (full tool-use) | `npm install -g @anthropic-ai/claude-code` |
| **Gemini CLI** ⚡ | Opens in terminal | `npm install -g @google/gemini-cli` |
| **OpenAI Codex** ⚡ | Opens in terminal | `npm install -g @openai/codex` |
| **GitHub Copilot** ⚡ | Opens in terminal | `gh extension install github/gh-copilot` |

> Claude Code is the recommended provider for full inline Windows AI agent experience with streaming and tool-use support.

---

## 🕹️ Usage

| Action | Result |
|---|---|
| **Click** Byte or Pixel | Opens inline AI chat window |
| **Right-click** anywhere | Context menu — switch AI provider, reset position, quit |
| **⌄ button** in chat | Switch AI provider |
| **↺ button** in chat | Start a fresh AI session |
| **✕ button** in chat | Close chat window |
| **Drag** the top strip | Move companions anywhere on screen |

---

## 📦 Build a Standalone .exe

```bat
npm run build
```

Output will be in the `dist/` folder — includes both an installer and a portable `.exe` for Windows automation workflows.

---

## 🔒 Privacy

- All conversations go directly through the AI CLI installed on your machine
- No data is collected, stored, or sent anywhere by this app
- The app never intercepts or logs your chat content
- 100% offline-first Windows AI automation

---

## 🛠️ Tech Stack

- **Electron** — Cross-platform desktop app framework
- **Vanilla JS** — Zero frontend framework dependencies
- **Claude Code CLI** — AI agent with tool-use and streaming
- **SVG Animations** — Smooth walking and bobbing character animations

---

## 🤝 Contributing

PRs are welcome! Especially for:
- Full inline streaming support for Gemini, Codex, Copilot
- New character designs
- Additional themes
- macOS / Linux support

---

## 📄 License

MIT — same as the original [lil-agents](https://github.com/ryanstephen/lil-agents) project.

---

## 🔍 Keywords

`windows ai agent` `desktop ai assistant` `claude code windows` `ai automation` `electron ai` `taskbar ai` `windows automation` `ai companion` `claude desktop` `gemini windows` `openai codex desktop` `ai chat windows` `local ai agent` `windows ai tool`
