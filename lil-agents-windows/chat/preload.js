const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('la', {
  sendMessage: (text) => ipcRenderer.send('send-message', text),
  closeChat:   ()     => ipcRenderer.send('close-chat'),
  newSession:  ()     => ipcRenderer.send('new-session'),
  changeProvider: (p) => ipcRenderer.send('change-provider', p),
  openLink:    (url)  => ipcRenderer.send('open-link', url),
  on: (ch, fn) => ipcRenderer.on(ch, (_, ...a) => fn(...a)),
})
