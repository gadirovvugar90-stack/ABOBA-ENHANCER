# ABOBA ENHANCER automatic updates

This project is configured to publish Windows app updates through the public GitHub Releases page for:

`https://github.com/gadirovvugar90-stack/ABOBA-ENHANCER`

## One-click installation for users

After a Windows installer has been published in GitHub Releases, users can double-click `INSTALL-ABOBA-ONE-CLICK.vbs`. It downloads the latest published setup executable and starts it without showing a CMD window. A `.bat` fallback is also included. Users do not need Node.js or to run npm commands.

## What users get

- The installed Windows app checks for updates shortly after startup and every 30 minutes.
- When a stable GitHub Release is available, the app downloads it in the background.
- The installer is applied when video processing is idle; the app restarts to finish the update.
- Existing keyboard shortcuts are preserved: Ctrl+O (import), Ctrl+Enter (enhance), Ctrl+Shift+R (Balanced preset).
- Desktop and Start Menu shortcuts are created by the Windows installer.

## One-time setup for the repository owner

1. Copy/commit this project into `gadirovvugar90-stack/ABOBA-ENHANCER`.
2. In GitHub, open **Settings → Actions → General → Workflow permissions** and allow **Read and write permissions**.
3. Push the project files to the default branch.
4. Push the matching release tag:

   ```bash
   git tag v0.3.5
   git push origin v0.3.5
   ```

5. Open the repository's **Actions** tab and wait for **Build and publish ABOBA ENHANCER updates** to finish.
6. Confirm the GitHub Release contains the Windows `.exe`, its `.blockmap`, and `latest.yml`.
7. Install `ABOBA-ENHANCER-Setup-0.3.5.exe` once. Users on older builds without this updater also need this one-time installation.

## Publishing each future version

1. Update `version` in `package.json` (for example, `0.3.6`).
2. Commit and push the changes.
3. Create and push the matching tag:

   ```bash
   git tag v0.3.6
   git push origin v0.3.6
   ```

GitHub Actions builds and publishes the installer and `latest.yml`. Do not upload only a source ZIP: the updater needs the release metadata and installer assets.

## Important

I cannot push to your GitHub repository from this chat. The ZIP contains the project changes and workflow; the release becomes available to everyone only after you push the files/tag and GitHub Actions succeeds. Auto-update is for the installed Windows app, not users running the source code from a ZIP.
