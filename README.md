# Embed Site Tester

A lightweight, responsive browser-based tool for checking whether websites can be displayed in an iframe.

## Features

- Accepts website URLs with or without `https://` (HTTPS is added when the protocol is omitted).
- Loads a website in an iframe preview.
- Opens the URL in a separate tab and copies it to the clipboard.
- Reloads or clears the preview.
- Includes example URLs and desktop, tablet, and mobile preview sizes.
- Provides status messages while attempting to load a frame.

## Important limitation

This tool cannot bypass iframe restrictions set by a website using `X-Frame-Options` or Content Security Policy (`frame-ancestors`). Browser security prevents this page from inspecting cross-origin iframe content, so a load event does not prove the page rendered visibly. Use **Open in new tab** to check the website independently.

## Run locally

Open `index.html` in a modern browser, or host the repository as a static website (for example, using GitHub Pages).

No backend or build step is required.