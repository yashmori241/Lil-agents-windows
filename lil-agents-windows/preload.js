const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('la', {
  characterClicked: (x, y, name) => ipcRenderer.send('character-clicked', { x, y, name }),
  showContextMenu:  ()           => ipcRenderer.send('show-context-menu'),
  dragWindow:       (dx, dy)     => ipcRenderer.send('drag-window', { dx, dy }),
  on: (ch, fn) => ipcRenderer.on(ch, (_, ...a) => fn(...a)),
})
