const { app, BrowserWindow, screen, ipcMain, Menu, shell } = require('electron')
const { spawn, execFile } = require('child_process')
const path = require('path')
const os = require('os')

// ─────────────────────────────────────────────
// State
// ─────────────────────────────────────────────
let companionWin = null
let chatWin      = null
let activeProc   = null
let selectedProvider = 'claude'
let chatCharacter    = null  // 'BIT' | 'ZAP'

const PROVIDERS = {
  claude:  { name: 'Claude Code',      cmd: 'claude',  args: ['-p','--output-format','stream-json','--input-format','stream-json','--verbose','--dangerously-skip-permissions'], streaming: true  },
  gemini:  { name: 'Gemini CLI',       cmd: 'gemini',  args: [],  streaming: false },
  codex:   { name: 'OpenAI Codex',     cmd: 'codex',   args: [],  streaming: false },
  copilot: { name: 'GitHub Copilot',   cmd: 'gh',      args: ['copilot','suggest'], streaming: false },
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function getWorkArea() {
  const d = screen.getPrimaryDisplay()
  return { bounds: d.bounds, workArea: d.workArea }
}

function companionBounds() {
  const { bounds, workArea } = getWorkArea()
  const W = 310, H = 130
  return {
    x: Math.floor(bounds.x + bounds.width  / 2 - W / 2),
    y: workArea.y + workArea.height - H,
    width: W, height: H,
  }
}

function chatBounds(charScreenX, charScreenY) {
  const { bounds, workArea } = getWorkArea()
  const W = 450, H = 340
  let x = charScreenX - W / 2
  let y = charScreenY - H - 12
  x = Math.max(bounds.x + 8, Math.min(x, bounds.x + bounds.width  - W - 8))
  y = Math.max(workArea.y + 8, y)
  return { x: Math.floor(x), y: Math.floor(y), width: W, height: H }
}

function findBinary(cmd, callback) {
  // Quickly check if the binary exists in PATH on Windows
  const whichCmd = process.platform === 'win32' ? 'where' : 'which'
  execFile(whichCmd, [cmd], (err, stdout) => {
    callback(err ? null : stdout.trim().split('\n')[0].trim())
  })
}

function killProc() {
  if (!activeProc) return
  try { activeProc.kill() } catch {}
  activeProc = null
}

// ─────────────────────────────────────────────
// Windows
// ─────────────────────────────────────────────
function createCompanionWindow() {
  const b = companionBounds()
  companionWin = new BrowserWindow({
    ...b,
    frame: false, transparent: true, alwaysOnTop: true,
    skipTaskbar: true, resizable: false, hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
    },
  })
  companionWin.setAlwaysOnTop(true, 'screen-saver')
  companionWin.loadFile(path.join(__dirname, 'renderer', 'index.html'))
  companionWin.webContents.on('did-finish-load', () => {
    companionWin.webContents.send('init', { provider: selectedProvider })
  })
  companionWin.on('closed', () => { companionWin = null })
}

function createChatWindow(charScreenX, charScreenY, characterName) {
  if (chatWin) { chatWin.close(); return }  // toggle

  const b = chatBounds(charScreenX, charScreenY)
  chatWin = new BrowserWindow({
    ...b,
    frame: false, transparent: false, alwaysOnTop: true,
    skipTaskbar: true, resizable: false, hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'chat', 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
    },
  })
  chatCharacter = characterName
  chatWin.loadFile(path.join(__dirname, 'chat', 'index.html'))
  chatWin.webContents.on('did-finish-load', () => {
    chatWin.webContents.send('init', {
      provider: selectedProvider,
      providerName: PROVIDERS[selectedProvider]?.name || 'AI',
      characterName,
    })
    startSession()
  })
  chatWin.on('closed', () => {
    chatWin = null; chatCharacter = null
    killProc()
    companionWin?.webContents.send('chat-closed')
  })
}

// ─────────────────────────────────────────────
// AI Session
// ─────────────────────────────────────────────
function startSession() {
  killProc()
  const prov = PROVIDERS[selectedProvider]
  if (!prov) return

  // For providers that don't support streaming JSON, open external terminal instead
  if (!prov.streaming) {
    launchExternalTerminal(prov)
    chatWin?.webContents.send('session-info',
      `Opening ${prov.name} in your terminal...\nSwitch back here any time — I'll be waiting.`)
    return
  }

  findBinary(prov.cmd, (binPath) => {
    if (!binPath) {
      chatWin?.webContents.send('session-error',
        `${prov.name} CLI not found.\n\nInstall it first:\n  npm install -g @anthropic-ai/claude-cli\n  or visit claude.ai/download`)
      return
    }

    activeProc = spawn(binPath, prov.args, {
      cwd: os.homedir(),
      env: { ...process.env },
      windowsHide: true,
    })

    let lineBuffer = ''

    activeProc.stdout.on('data', (chunk) => {
      lineBuffer += chunk.toString('utf8')
      const lines = lineBuffer.split('\n')
      lineBuffer = lines.pop()
      for (const line of lines) {
        const raw = line.trim()
        if (!raw) continue
        try {
          const msg = JSON.parse(raw)
          handleClaudeMessage(msg)
        } catch {}
      }
    })

    activeProc.stderr.on('data', (d) => {
      const text = d.toString()
      if (text.trim()) chatWin?.webContents.send('session-error', text)
    })

    activeProc.on('close', (code) => {
      chatWin?.webContents.send('session-closed', code)
      companionWin?.webContents.send('agent-idle')
      activeProc = null
    })

    activeProc.on('error', (err) => {
      chatWin?.webContents.send('session-error', `Failed to start ${prov.name}:\n${err.message}`)
    })

    chatWin?.webContents.send('session-ready')
    companionWin?.webContents.send('agent-ready')
  })
}

function handleClaudeMessage(msg) {
  if (!chatWin) return
  const type = msg.type

  if (type === 'text') {
    chatWin.webContents.send('ai-text', msg.text ?? '')
    companionWin?.webContents.send('agent-busy')
  } else if (type === 'tool_use') {
    chatWin.webContents.send('ai-tool', { name: msg.name, input: msg.input })
    companionWin?.webContents.send('agent-busy')
  } else if (type === 'tool_result') {
    chatWin.webContents.send('ai-tool-result', msg.content)
  } else if (type === 'result' || type === 'turn_complete' || type === 'message_stop') {
    chatWin.webContents.send('ai-done')
    companionWin?.webContents.send('agent-done')
  } else if (type === 'error' || msg.error) {
    chatWin.webContents.send('session-error', msg.error?.message || JSON.stringify(msg))
  }
}

function launchExternalTerminal(prov) {
  const cmd = [prov.cmd, ...prov.args].join(' ')
  const home = os.homedir()
  const attempts = [
    () => { const p = spawn('wt', ['new-tab','--title', prov.name,'--',  'cmd', '/k', cmd], { cwd: home, detached: true }); p.unref() },
    () => { const p = spawn('pwsh', ['-NoExit', '-Command', cmd], { cwd: home, detached: true }); p.unref() },
    () => { const p = spawn('powershell', ['-NoExit', '-Command', cmd], { cwd: home, detached: true }); p.unref() },
    () => { const p = spawn('cmd', ['/k', cmd], { cwd: home, detached: true, shell: true }); p.unref() },
  ]
  for (const attempt of attempts) {
    try { attempt(); return } catch {}
  }
}

// ─────────────────────────────────────────────
// IPC
// ─────────────────────────────────────────────
ipcMain.on('character-clicked', (_, { x, y, name }) => {
  createChatWindow(x, y, name)
  companionWin?.webContents.send('chat-opened', name)
})

ipcMain.on('send-message', (_, text) => {
  if (!activeProc?.stdin) return
  const json = JSON.stringify({ type: 'user', message: { role: 'user', content: text } })
  activeProc.stdin.write(json + '\n')
  companionWin?.webContents.send('agent-busy')
})

ipcMain.on('close-chat', () => { chatWin?.close() })

ipcMain.on('new-session', () => { startSession() })

ipcMain.on('change-provider', (_, prov) => {
  if (!PROVIDERS[prov]) return
  selectedProvider = prov
  killProc()
  chatWin?.close()
  companionWin?.webContents.send('provider-changed', prov)
})

ipcMain.on('show-context-menu', (_, { x, y } = {}) => {
  const items = Object.entries(PROVIDERS).map(([key, val]) => ({
    label: val.name,
    type: 'radio',
    checked: selectedProvider === key,
    click: () => ipcMain.emit('change-provider', null, key),
  }))
  const menu = Menu.buildFromTemplate([
    { label: 'Lil Agents  ·  Windows', enabled: false },
    { type: 'separator' },
    { label: 'AI Provider', submenu: items },
    { type: 'separator' },
    { label: 'Reset position', click: () => {
        const b = companionBounds()
        companionWin?.setPosition(b.x, b.y)
      }
    },
    { label: 'Quit Lil Agents', click: () => app.quit() },
  ])
  menu.popup({ window: companionWin })
})

ipcMain.on('drag-window', (_, { dx, dy }) => {
  if (!companionWin) return
  const [x, y] = companionWin.getPosition()
  companionWin.setPosition(x + Math.round(dx), y + Math.round(dy))
})

ipcMain.on('open-link', (_, url) => shell.openExternal(url))

// ─────────────────────────────────────────────
// Lifecycle
// ─────────────────────────────────────────────
app.whenReady().then(createCompanionWindow)
app.on('window-all-closed', () => { killProc(); app.quit() })
app.on('before-quit', killProc)
