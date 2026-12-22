const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");
const { autoUpdater } = require("electron-updater");

// Ship FFmpeg with the app so users do not need to install it separately.
function resolveBundledBinary(value) {
  if (!value) return null;
  let p = typeof value === "string" ? value : (value.path || null);
  if (!p) return null;
  // When packaged with asar, native binaries are unpacked to app.asar.unpacked
  if (p.includes("app.asar") && !p.includes("app.asar.unpacked")) {
    const unpacked = p.replace("app.asar", "app.asar.unpacked");
    if (fs.existsSync(unpacked)) p = unpacked;
  }
  return fs.existsSync(p) ? p : null;
}
let bundledFfmpeg = null;
let bundledFfprobe = null;
try { bundledFfmpeg = resolveBundledBinary(require("ffmpeg-static")); } catch {}
try { bundledFfprobe = resolveBundledBinary(require("ffprobe-static")); } catch {}

const DEFAULT_FEED = "https://github.com/gadirovvugar90-stack/ABOBA-ENHANCER/releases/latest/download/";
let win;
let isProcessing = false;
let updateFeedUrl = DEFAULT_FEED;
let autoUpdateEnabled = true;
let updateStatus = { state: "not-configured", message: "Add an update feed URL to enable automatic updates." };
let autoCheckTimer = null;
let updateReadyToInstall = false;
let updaterListenersRegistered = false;

function installUpdateWhenIdle() {
  if (updateReadyToInstall && autoUpdateEnabled && !isProcessing) {
    updateReadyToInstall = false;
    updateStatus = { ...updateStatus, state: "downloaded", message: "Update ready — restarting to install…" };
    sendUpdateStatus();
    setTimeout(() => autoUpdater.quitAndInstall(false, true), 1200);
  }
}

const updateConfigPath = () => path.join(app.getPath("userData"), "update-config.json");
function readUpdateConfig() {
  try {
    const cfg = JSON.parse(fs.readFileSync(updateConfigPath(), "utf8"));
    updateFeedUrl = typeof cfg.feedUrl === "string" ? cfg.feedUrl : DEFAULT_FEED;
    autoUpdateEnabled = cfg.autoUpdate !== false;
  } catch {
    updateFeedUrl = DEFAULT_FEED;
    autoUpdateEnabled = true;
  }
}
function writeUpdateConfig() {
  try {
    fs.mkdirSync(path.dirname(updateConfigPath()), { recursive: true });
    fs.writeFileSync(updateConfigPath(), JSON.stringify({
      feedUrl: updateFeedUrl,
      autoUpdate: autoUpdateEnabled,
    }, null, 2));
  } catch (e) {
    console.error("Could not save update config:", e);
  }
}
function sendUpdateStatus() {
  if (win && !win.isDestroyed()) {
    win.webContents.send("app:update-status", { ...updateStatus, feedUrl: updateFeedUrl, autoUpdate: autoUpdateEnabled });
  }
}
function configureUpdater() {
  if (!app.isPackaged) {
    updateStatus = { state: "development", message: "Automatic updates run in the installed Windows build." };
    return;
  }
  if (!updateFeedUrl) {
    updateStatus = { state: "not-configured", message: "Set your update server URL in Settings → Updates." };
    return;
  }
  try {
    autoUpdater.setFeedURL({ provider: "generic", url: updateFeedUrl.replace(/\/?$/, "/") });
    autoUpdater.autoDownload = autoUpdateEnabled;
    autoUpdater.autoInstallOnAppQuit = autoUpdateEnabled;
    if (!updaterListenersRegistered) {
    updaterListenersRegistered = true;
    autoUpdater.on("checking-for-update", () => {
      updateStatus = { ...updateStatus, state: "checking", message: "Checking for updates…" };
      sendUpdateStatus();
    });
    autoUpdater.on("update-available", info => {
      updateStatus = {
        ...updateStatus,
        state: "available",
        message: autoUpdateEnabled
          ? `Version ${info.version} found — downloading automatically…`
          : `Version ${info.version} is available.`,
        version: info.version,
      };
      sendUpdateStatus();
    });
    autoUpdater.on("update-not-available", info => {
      updateStatus = { ...updateStatus, state: "current", message: `You're up to date (v${info.version}).`, version: info.version };
      sendUpdateStatus();
    });
    autoUpdater.on("download-progress", p => {
      updateStatus = { ...updateStatus, state: "downloading", message: `Downloading update… ${Math.round(p.percent)}%`, percent: p.percent };
      sendUpdateStatus();
    });
    autoUpdater.on("update-downloaded", info => {
      updateStatus = { ...updateStatus, state: "downloaded", message: `Version ${info.version} downloaded.`, version: info.version };
      sendUpdateStatus();
      updateReadyToInstall = true;
      installUpdateWhenIdle();
    });
    autoUpdater.on("error", err => {
      updateStatus = { ...updateStatus, state: "error", message: err.message || "Update check failed." };
      sendUpdateStatus();
    });
    }
    if (autoCheckTimer) { clearInterval(autoCheckTimer); autoCheckTimer = null; }
    if (autoUpdateEnabled) {
      setTimeout(() => { autoUpdater.checkForUpdates().catch(() => {}); }, 3000);
      autoCheckTimer = setInterval(() => { autoUpdater.checkForUpdates().catch(() => {}); }, 30 * 60 * 1000);
    }
  } catch (e) {
    updateStatus = { ...updateStatus, state: "error", message: e.message };
    sendUpdateStatus();
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1500, height: 940, minWidth: 1120, minHeight: 720,
    backgroundColor: "#09090d", title: "ABOBA ENHANCER",
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false }
  });
  if (process.env.NODE_ENV === "development") win.loadURL("http://localhost:5173");
  else win.loadFile(path.join(__dirname, "../dist/index.html"));
}
app.whenReady().then(() => {
  readUpdateConfig();
  createWindow();
  configureUpdater();
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle("app:open-video", async () => {
  const r = await dialog.showOpenDialog(win, { properties: ["openFile"], filters: [{ name: "Video", extensions: ["mp4","mov","mkv","avi","webm","m4v"] }] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle("app:temp-preview", async () => {
  const dir = path.join(app.getPath("userData"), "previews");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "preview_" + Date.now() + ".mp4");
});
ipcMain.handle("app:save-video", async (_, suggested) => {
  const r = await dialog.showSaveDialog(win, { defaultPath: suggested || "aboba-enhanced.mp4", filters: [{ name: "MP4 Video", extensions: ["mp4"] }] });
  return r.canceled ? null : r.filePath;
});
ipcMain.handle("app:probe", async (_, file) => {
  const ffprobe = process.env.FFPROBE_PATH || bundledFfprobe || "ffprobe";
  return new Promise(resolve => {
    const p = spawn(ffprobe, ["-v","error","-select_streams","v:0","-show_entries","stream=width,height,r_frame_rate,codec_name,duration","-of","json",file]);
    let out = ""; let err = "";
    p.stdout.on("data", d => out += d); p.stderr.on("data", d => err += d);
    p.on("close", code => {
      if (code !== 0) return resolve({ error: err || "ffprobe failed. Install FFmpeg and add it to PATH." });
      try { resolve(JSON.parse(out).streams?.[0] || { error: "No video stream found." }); } catch { resolve({ error: "Could not read video metadata." }); }
    });
    p.on("error", () => resolve({ error: "FFprobe was not found. Install FFmpeg and add ffprobe to PATH." }));
  });
});
ipcMain.handle("app:enhance", async (event, opts) => {
  const ffmpeg = process.env.FFMPEG_PATH || bundledFfmpeg || "ffmpeg";
  const {
    input, output, scale = 2, denoise = 0, sharpen = 0, deblur = 0, brightness = 0,
    contrast = 1, saturation = 1, deblock = 0, deband = 0, detail = sharpen,
    gamma = 1, grain = 0, chroma = 0, quality = 18, fps = "source",
    fixCompression = deblock, improveDetail = detail, reduceNoise = denoise,
    dehalo = 0, antiAliasDeblur = deblur,
    previewSeconds = 0, seekSeconds = 0
  } = opts;
  const filters = [];
  // Real local FFmpeg filters (classical processing, not proprietary Topaz neural weights).
  const compressionStrength = Math.max(0, Math.min(100, Number(fixCompression) || 0));
  if (compressionStrength > 0) {
    const weak = (compressionStrength / 100 * 0.5).toFixed(2);
    const strong = (compressionStrength / 100 * 0.35).toFixed(2);
    filters.push(`deblock=filter=weak:block=8:alpha=${weak}:beta=${strong}`);
  }
  const noiseStrength = Math.max(0, Math.min(100, Number(reduceNoise) || 0));
  const chromaNoise = Math.max(0, Math.min(100, Number(chroma) || 0));
  if (noiseStrength > 0 || chromaNoise > 0) {
    const luma = (0.3 + noiseStrength / 20).toFixed(2);
    const chromaStrength = (chromaNoise / 12).toFixed(2);
    const lumaTmp = (noiseStrength / 10).toFixed(2);
    const chromaTmp = (chromaNoise / 8).toFixed(2);
    filters.push(`hqdn3d=${luma}:${chromaStrength}:${lumaTmp}:${chromaTmp}`);
  }

  // Upscale first (when requested) so sharpening/detail is applied at output resolution.
  const outScale = Math.max(1, Math.min(4, Number(scale) || 1));
  if (outScale !== 1) {
    filters.push(`scale=iw*${outScale}:ih*${outScale}:flags=lanczos`);
  }

  // Dehalo / edge cleanup (conservative).
  const haloStrength = Math.max(0, Math.min(100, Number(dehalo) || 0));
  if (haloStrength > 0) {
    filters.push(`unsharp=lx=3:ly=3:la=${(-haloStrength/400).toFixed(3)}`);
  }

  // Color/tone.
  filters.push(`eq=brightness=${Number(brightness).toFixed(3)}:contrast=${Number(contrast).toFixed(3)}:saturation=${Number(saturation).toFixed(3)}:gamma=${Number(gamma).toFixed(3)}`);

  // Detail recovery / sharpening (visible improvement).
  const detailAmount = Math.max(0, Math.min(100, Number(improveDetail) || 0));
  const sharpenAmount = Math.max(0, Math.min(100, Number(sharpen) || 0));
  const totalSharpen = Math.min(2.5, (detailAmount / 100) * 1.0 + (sharpenAmount / 100) * 1.4);
  if (totalSharpen > 0.01) {
    filters.push(`unsharp=lx=5:ly=5:la=${totalSharpen.toFixed(3)}:cx=3:cy=3:ca=${(totalSharpen*0.15).toFixed(3)}`);
  }
  // Contrast Adaptive Sharpening for crispness (works well after upscale)
  const casStrength = Math.min(1, (detailAmount / 100) * 0.35 + (sharpenAmount / 100) * 0.55 + (outScale > 1 ? 0.15 : 0.05));
  if (casStrength > 0.02) {
    filters.push(`cas=${casStrength.toFixed(3)}`);
  }

  const signedDeblur = Math.max(-100, Math.min(100, Number(antiAliasDeblur) || 0));
  if (signedDeblur < 0) {
    const sigma = (0.5 + Math.abs(signedDeblur) / 100 * 1.5).toFixed(2);
    filters.push(`gblur=sigma=${sigma}`);
  } else if (signedDeblur > 0) {
    const amt = (signedDeblur / 100 * 1.2).toFixed(3);
    filters.push(`unsharp=lx=3:ly=3:la=${amt}:cx=3:cy=3:ca=0.0`);
  }

  if (deband > 0) {
    const threshold = (0.004 + (Number(deband) / 100) * 0.04).toFixed(4);
    filters.push(`deband=1thr=${threshold}:2thr=${threshold}:3thr=${threshold}:4thr=${threshold}:range=16:blur=1`);
  }
  if (grain > 0) filters.push(`noise=alls=${Math.round(Number(grain) * 0.6)}:allf=t+u`);
  if (["30", "60"].includes(String(fps))) filters.push(`fps=${Number(fps)}`);

  const crf = Math.max(12, Math.min(30, Number(quality) || 18));
  const vf = filters.join(",");
  const args = ["-y"];
  const ss = Math.max(0, Number(seekSeconds) || 0);
  const t = Math.max(0, Number(previewSeconds) || 0);
  if (ss > 0) args.push("-ss", String(ss));
  args.push("-i", input);
  if (t > 0) args.push("-t", String(t));
  args.push("-vf",vf,"-map","0:v:0","-map","0:a?","-c:v","libx264","-preset", t > 0 ? "veryfast" : "medium","-crf",String(crf),"-c:a","copy","-movflags","+faststart",output);
  isProcessing = true;
  return new Promise(resolve => {
    const p = spawn(ffmpeg, args);
    let stderr = "";
    p.stderr.on("data", d => {
      stderr += d.toString();
      const m = stderr.match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g);
      if (m?.length) event.sender.send("app:progress", { message: "Processing " + m[m.length - 1] });
    });
    p.on("close", code => {
      isProcessing = false;
      installUpdateWhenIdle();
      if (code === 0) resolve({ ok: true, output });
      else {
        // Fallback: if some filter unavailable in ffmpeg build, retry with safe filter set.
        const safe = ["scale=iw*"+outScale+":ih*"+outScale+":flags=lanczos","hqdn3d=1.5:1.0:4:3","unsharp=lx=5:ly=5:la=0.8:cx=3:cy=3:ca=0.2","eq=contrast=1.03:saturation=1.02"].join(",");
        const args2 = ["-y"]; if(ss>0) args2.push("-ss",String(ss)); args2.push("-i",input); if(t>0) args2.push("-t",String(t)); args2.push("-vf",safe,"-map","0:v:0","-map","0:a?","-c:v","libx264","-preset",t>0?"veryfast":"medium","-crf",String(crf),"-c:a","copy","-movflags","+faststart",output);
        const p2 = spawn(ffmpeg, args2);
        let err2 = "";
        p2.stderr.on("data", d=>{ err2 += d.toString(); const m = err2.match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g); if(m?.length) event.sender.send("app:progress",{message:"Processing "+m[m.length-1]}); });
        p2.on("close", code2 => {
          isProcessing = false;
          installUpdateWhenIdle();
          resolve(code2 === 0 ? { ok:true, output, note:"fallback-filters" } : { error: (err2 || stderr).slice(-1600) || "FFmpeg enhancement failed." });
        });
        p2.on("error", () => { isProcessing=false; resolve({ error: "FFmpeg was not found. Install FFmpeg or use the packaged app build." }); });
      }
    });
    p.on("error", () => { isProcessing=false; resolve({ error: "FFmpeg was not found. Install FFmpeg or use the packaged app build." }); });
  });
});

ipcMain.handle("app:update-status", () => ({ ...updateStatus, feedUrl: updateFeedUrl, autoUpdate: autoUpdateEnabled }));
ipcMain.handle("app:set-update-feed", async (_, feedUrl) => {
  const clean = String(feedUrl || "").trim();
  if (clean && !/^https?:\/\//i.test(clean)) return { ok: false, error: "Enter a valid https:// update URL." };
  updateFeedUrl = clean;
  writeUpdateConfig();
  updateStatus = clean
    ? { ...updateStatus, state: "configured", message: "Update server saved. Automatic updates are active." }
    : { ...updateStatus, state: "not-configured", message: "Automatic updates are disabled." };
  sendUpdateStatus();
  if (app.isPackaged && clean) configureUpdater();
  return { ok: true, status: { ...updateStatus, feedUrl: updateFeedUrl, autoUpdate: autoUpdateEnabled } };
});
ipcMain.handle("app:set-auto-update", async (_, enabled) => {
  autoUpdateEnabled = Boolean(enabled);
  writeUpdateConfig();
  if (app.isPackaged) {
    autoUpdater.autoDownload = autoUpdateEnabled;
    autoUpdater.autoInstallOnAppQuit = autoUpdateEnabled;
    if (autoUpdateEnabled) {
      configureUpdater();
      autoUpdater.checkForUpdates().catch(() => {});
    }
  }
  updateStatus = { ...updateStatus, message: autoUpdateEnabled
    ? "Automatic updates ON — checks on startup and every 30 minutes, installs on restart."
    : "Automatic updates OFF — use 'Check for updates' manually." };
  sendUpdateStatus();
  return { ok: true, autoUpdate: autoUpdateEnabled };
});
ipcMain.handle("app:check-updates", async () => {
  if (!app.isPackaged) return { ok: false, error: "Build and install the Windows app first to test updates." };
  if (!updateFeedUrl) return { ok: false, error: "Set your update server URL in Settings first." };
  try { await autoUpdater.checkForUpdates(); return { ok: true }; }
  catch (e) { updateStatus = { ...updateStatus, state: "error", message: e.message }; sendUpdateStatus(); return { ok: false, error: e.message }; }
});
ipcMain.handle("app:download-update", async () => {
  try { await autoUpdater.downloadUpdate(); return { ok: true }; }
  catch (e) { return { ok: false, error: e.message }; }
});
ipcMain.handle("app:install-update", () => { autoUpdater.quitAndInstall(); return { ok: true }; });

// Delete / uninstall app + its data and shortcuts
ipcMain.handle("app:uninstall", async () => {
  const { response } = await dialog.showMessageBox(win, {
    type: "warning",
    buttons: ["Cancel", "Delete ABOBA ENHANCER"],
    defaultId: 0,
    cancelId: 0,
    title: "Delete ABOBA ENHANCER",
    message: "Delete the application, its data, and desktop shortcuts?",
    detail: "This removes the app folder, saved update settings, and shortcuts. Files you exported with the app are not touched unless they are inside the app folder.",
  });
  if (response !== 1) return { ok: false, canceled: true };

  const exePath = app.getPath("exe");
  const appDir = app.isPackaged
    ? (exePath.toLowerCase().includes("\\electron\\") ? path.dirname(path.dirname(path.dirname(exePath))) : path.dirname(exePath))
    : app.getAppPath();
  const userData = app.getPath("userData");
  const desktop = app.getPath("desktop");
  const startMenu = path.join(app.getPath("appData"), "Microsoft", "Windows", "Start Menu", "Programs");
  const script = path.join(os.tmpdir(), "aboba_delete_app.bat");
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const lines = [
    "@echo off",
    "timeout /t 2 /nobreak >nul",
    `taskkill /F /IM "${path.basename(exePath)}" >nul 2>&1`,
    `if exist ${q(appDir)} rmdir /S /Q ${q(appDir)}`,
    `if exist ${q(userData)} rmdir /S /Q ${q(userData)}`,
    `del /F /Q ${q(path.join(desktop, "ABOBA ENHANCER.lnk"))} >nul 2>&1`,
    `del /F /Q ${q(path.join(desktop, "ABOBA-ENHANCER.lnk"))} >nul 2>&1`,
    `del /F /Q ${q(path.join(startMenu, "ABOBA ENHANCER.lnk"))} >nul 2>&1`,
    `del /F /Q ${q(script)} >nul 2>&1`,
  ];
  fs.writeFileSync(script, lines.join("\r\n") + "\r\n", "utf8");
  spawn("cmd.exe", ["/c", script], { detached: true, stdio: "ignore", windowsHide: true }).unref();
  app.quit();
  return { ok: true };
});
