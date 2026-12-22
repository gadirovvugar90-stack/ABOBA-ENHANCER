ABOBA ENHANCER 0.4.2 — GUI downloader

For users: double-click ABOBA-ONE-CLICK-DOWNLOAD.vbs. It opens a graphical download window, downloads the published Windows installer directly from GitHub Releases, shows progress/speed/ETA, then launches setup. No terminal window is shown and it does not build the app from source on the user's PC.

IMPORTANT: The GitHub repository must publish a release asset named ABOBA-ENHANCER-Setup-<version>.exe. This downloader cannot publish the release or create that installer. A direct download cannot be made faster than the user's network or GitHub CDN; this version avoids the much slower source-download + npm dependency installation fallback.

Keep ABOBA-ONE-CLICK-DOWNLOAD.vbs and ABOBA-DOWNLOAD-INSTALL.ps1 in the same folder.
