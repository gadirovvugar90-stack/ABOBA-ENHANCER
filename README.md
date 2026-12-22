# ABOBA ENHANCER 0.3.6


## One-click Windows installation

For users, double-click `INSTALL-ABOBA-ONE-CLICK.vbs`. It runs the installer helper without opening a CMD window, finds the newest published Windows installer in the configured public GitHub repository, downloads it, and launches the installer. (`INSTALL-ABOBA-ONE-CLICK.bat` is also included as a visible fallback.) No Node.js, npm, or manual CMD commands are required for end users. The repository must already have a successful GitHub Release containing `ABOBA-ENHANCER-Setup-<version>.exe`. The generated NSIS installer is configured for one-click installation and creates Desktop and Start Menu shortcuts.

## Automatic in-app updates

The Windows desktop app has an automatic updater enabled by default. It checks on startup and every 30 minutes, downloads published updates, and installs them after the current video export finishes. Users do not need to download project ZIP files for future updates.

Update feed (GitHub Releases):
`https://github.com/gadirovvugar90-stack/ABOBA-ENHANCER/releases/latest/download/`

### One-time publisher setup

1. Push this project to the GitHub repository `gadirovvugar90-stack/ABOBA-ENHANCER`.
2. In GitHub, open **Settings → Actions → General → Workflow permissions** and allow the workflow to create releases (read/write repository contents).
3. Push a version tag, for example `v0.3.4`. The included GitHub Actions workflow builds the Windows installer and publishes the installer, `latest.yml`, and `.blockmap` files to a GitHub Release.
4. Install the generated `ABOBA-ENHANCER-Setup-0.3.4.exe` once. Existing installed 0.3.2 users will receive 0.3.3 only if their installed copy already has the updater enabled and this release is published to the configured repository.

For every later update: increase `version` in `package.json`, commit and push, then push a matching `vX.Y.Z` tag. GitHub Actions builds and publishes the update automatically. Keep the release assets (`latest.yml`, installer, and blockmap) together in the latest GitHub Release.

### User controls

- **Settings → Updates → Auto-update:** ON by default.
- **Check for updates:** manually checks the same feed.
- **Update timing:** startup and every 30 minutes; installs automatically when no video export is running.
- The update feed can be changed in Settings → Updates.

## Build locally on Windows

Run `BUILD-INSTALLER-WINDOWS.bat`. The installer output is in `release/`.

## Processing note

Video exports use local FFmpeg filters for compression cleanup, detail recovery, sharpening, denoising, halo softening, anti-alias/deblur approximation, color adjustments, and scaling. These controls are functional classical image-processing operations, not proprietary Topaz models or genuine neural AI inference. A true neural AI engine still requires integrating a neural model runtime and model weights. The Dehalo and negative Anti-alias settings use conservative smartblur approximations because standard FFmpeg does not provide a dedicated dehalo filter.


## Automatic updates

See [AUTO-UPDATE-SETUP.md](AUTO-UPDATE-SETUP.md) for the GitHub Releases setup and the steps for publishing future updates.


## One-click installation and desktop shortcut (0.3.8)

Run `INSTALL-ABOBA-ONE-CLICK.vbs` (or the BAT version). It downloads the latest published Windows setup from GitHub, waits for installation, creates desktop and Start Menu shortcuts, and launches ABOBA ENHANCER. Afterward, double-click the desktop icon to open the app.


### Output scale (v0.3.9)
The Output scale control includes **Original**, which keeps the input video dimensions (1×) without upscaling, plus 2×, 3×, and 4× Lanczos output options. Enhancement filters and export encoding still apply when Original is selected.


## Desktop shortcuts (v0.4.1)

The Windows installer is configured to always create an `ABOBA ENHANCER` desktop shortcut and a Start Menu shortcut. The one-click installer also creates and verifies both shortcuts after installation, including when the Windows Desktop folder is redirected.
