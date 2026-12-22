# ABOBA ENHANCER 0.3.0

## In-app updater
This build includes an Electron auto-updater. It can install signed/published app releases from a generic HTTPS update feed. Users do not need to download a new source ZIP for each release.

### Important publisher setup (one time)
1. Create a stable HTTPS folder or static hosting location for Windows releases.
2. Keep the `publish` URL in `package.json` synchronized with that folder.
3. Build a Windows release with `npm run dist` on Windows. The `release` folder contains the setup EXE, `latest.yml`, and blockmap files. Upload all generated files to the configured update folder.
4. Install the app. In Settings → Updates, enter the same HTTPS folder URL (ending in `/`) and save it. Restart the app once.
5. For each new release, increment `version` in `package.json`, build again, and upload the new release artifacts to the same folder. Users can then click **Check for updates** inside ABOBA, download, and restart to install.

The update host is not configured by default: no developer-owned server or GitHub repository was provided. The update UI is ready, but remote updates cannot work until the publisher hosts release files and configures the URL.

## Build on Windows
- Install Node.js 20+
- Extract the project
- Run `BUILD-INSTALLER-WINDOWS.bat`
- Installer output is in `release/`

## Current processing
The app uses local FFmpeg filters for actual exports. AI model names in the library are workflow targets until their neural runtimes and model weights are integrated. Topaz Proteus/Iris weights are proprietary and are not bundled.
