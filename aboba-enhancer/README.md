# ABOBA ENHANCER 0.3.1

## Automatic in-app updater
- **Auto-update is ON by default** in Settings → Updates.
- On startup (and every 30 minutes) the installed Windows app checks the configured HTTPS feed, downloads new releases automatically, and restarts to install when idle.
- You can turn auto-update OFF in Settings → Updates and use **Check for updates** manually.
- The default feed points to this repository's GitHub Releases:
  `https://github.com/gadirovvugar90-stack/ABOBA-ENHANCER/releases/latest/download/`

### Publisher setup (one time)
1. Run `BUILD-INSTALLER-WINDOWS.bat` on Windows to produce `release/` with the Setup EXE, `latest.yml`, and `.blockmap` files.
2. Upload every file from `release/` to a GitHub Release on this repository.
3. Installed users will pick up the new version automatically on startup or within 30 minutes.

No developer-owned server is required beyond GitHub Releases.

## Delete / uninstall
- **In-app:** Settings → Updates → **Delete app** (asks for confirmation, then removes the app, its data, and shortcuts).
- **Standalone:** double-click `DELETE_ABOBA_ENHANCER.bat` in the app folder and type `DELETE`.
- Exported videos outside the app folder are not deleted.

## Build on Windows
- Install Node.js 20+
- Extract the project
- Run `BUILD-INSTALLER-WINDOWS.bat`
- Installer output is in `release/`

## Current processing
The app uses local FFmpeg filters for actual exports. AI model names in the library are workflow targets until their neural runtimes and model weights are integrated. Topaz Proteus/Iris weights are proprietary and are not bundled.
