/**
 * HAL-Nexus | Proceso Principal de Aplicación de Escritorio (Electron)
 * Autor Oficial: Kevin Alexis Bahamonde Cárdenas (alexis.bahamonde172@gmail.com)
 *
 * Inicia automáticamente `server/index.js` en segundo plano leyendo el hardware
 * físico real de la PC donde se instaló (smartctl, lsblk, lsusb, sensores hwmon, adb)
 * y abre una ventana nativa oscura bajo estética Monolith Carbon (#050505).
 */

const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

const BACKEND_PORT = Number(process.env.PORT) || 3001;
const BACKEND_STATUS_URL = `http://127.0.0.1:${BACKEND_PORT}/api/status`;

let mainWindow = null;
let embeddedServerInstance = null;

/**
 * Verifica si el motor nativo de telemetría (server/index.js) ya está respondiendo en el puerto 3001
 */
function checkBackendAlive(timeoutMs = 700) {
  return new Promise(resolve => {
    const req = http.get(BACKEND_STATUS_URL, res => {
      res.resume();
      resolve(res.statusCode >= 200 && res.statusCode < 500);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve(false);
    });
  });
}

/**
 * Inicia `server/index.js` directamente dentro del proceso principal de Electron
 * (sin depender de un binario `node` externo en la PC donde se abre el USB Portable).
 */
async function ensureNativeHardwareBackend() {
  const alreadyRunning = await checkBackendAlive();
  if (alreadyRunning) {
    console.log('[HAL-Nexus Electron] Motor nativo detectado activo en 127.0.0.1:' + BACKEND_PORT);
    return;
  }

  const serverEntry = path.join(__dirname, 'server', 'index.js');
  if (!fs.existsSync(serverEntry)) {
    console.warn('[HAL-Nexus Electron] No se encontró server/index.js en:', serverEntry);
    return;
  }

  try {
    process.env.PORT = String(BACKEND_PORT);
    process.env.HOST = '127.0.0.1';
    process.env.HAL_NEXUS_DESKTOP = '1';

    const backendModule = require(serverEntry);
    const startFn = backendModule.startServer || backendModule.bootstrap;
    if (typeof startFn === 'function') {
      embeddedServerInstance = await startFn({ port: BACKEND_PORT, host: '127.0.0.1' });
    }
  } catch (reqErr) {
    console.error('[HAL-Nexus Electron] Error al iniciar servidor integrado server/index.js:', reqErr.message);
  }

  // Esperar hasta 2 segundos a que el servidor Express + Socket.IO quede listo
  for (let attempt = 0; attempt < 10; attempt++) {
    const ready = await checkBackendAlive(250);
    if (ready) break;
    await new Promise(r => setTimeout(r, 200));
  }
}

/**
 * Crea la ventana principal estilo Monolith Carbon (#050505)
 */
async function createMonolithCarbonWindow() {
  await ensureNativeHardwareBackend();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 360,
    minHeight: 640,
    backgroundColor: '#050505',
    darkTheme: true,
    autoHideMenuBar: true,
    title: 'HAL-Nexus | Suite Forense y Telemetría de Hardware 3D — Kevin Alexis Bahamonde Cárdenas',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false
    }
  });

  // Permitir acceso a WebUSB, WebHID y Web Bluetooth desde la ventana de Electron
  mainWindow.webContents.session.setPermissionCheckHandler(() => true);
  mainWindow.webContents.session.setDevicePermissionHandler(() => true);

  // Abrir enlaces externos (mailto:, Gmail Web, etc.) en el sistema operativo anfitrión
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('mailto:') || url.startsWith('https://mail.google.com') || url.startsWith('http')) {
      shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL || (process.env.ELECTRON_DEV ? 'http://localhost:5173' : null);
  const distIndex = path.join(__dirname, 'dist', 'index.html');
  const rootIndex = path.join(__dirname, 'index.html');

  if (devServerUrl) {
    try {
      await mainWindow.loadURL(devServerUrl);
      return;
    } catch {
      // Fallback a archivo local si el servidor Vite de desarrollo no está corriendo
    }
  }

  if (fs.existsSync(distIndex)) {
    await mainWindow.loadFile(distIndex);
  } else {
    await mainWindow.loadFile(rootIndex);
  }
}

app.whenReady().then(() => {
  createMonolithCarbonWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMonolithCarbonWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (embeddedServerInstance && typeof embeddedServerInstance.close === 'function') {
    try {
      embeddedServerInstance.close();
    } catch {
      // Ignorar al cerrar
    }
  }
});
