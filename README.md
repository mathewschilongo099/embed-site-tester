# Embed Site Tester

A responsive website utility with two preview modes:

- **Standard iframe:** Directly embeds the entered public website in the browser.
- **Advanced remote browser:** Launches a temporary interactive cloud browser and embeds its live viewer in the app. This can display pages that do not allow direct iframe embedding, subject to the target site's access rules, Browserless service limits, and website compatibility.

## Features

- Accepts URLs with or without `https://`.
- Standard iframe preview, reload, clear, open-in-new-tab, and copy URL.
- Desktop, tablet, and mobile frame sizing.
- Advanced mode with remote interactive browser, click, scroll, and typing.
- Remote viewer uses a server-side Browserless token; the token is never sent to the user's browser.

## Configure the remote viewer on Vercel

The advanced mode requires a Browserless account and a token. It is not activated until these environment variables are configured in the Vercel project:

1. Create an account at [Browserless](https://www.browserless.io/) and copy an API token from its dashboard.
2. In Vercel, open the **site-tester** project → **Settings** → **Environment Variables**.
3. Add:
   - `BROWSERLESS_TOKEN`: your Browserless API token (keep this secret).
   - `REMOTE_VIEWER_PASSWORD`: a long, private access key you create. You must enter this key in the tool before launching a remote session.
4. Add both variables to the **Production** environment (and Preview if you want to test preview deployments).
5. Redeploy the project so the new variables are applied.

The remote session is temporary (about 2 minutes in this implementation). Browserless usage may consume account quota or incur charges according to your Browserless plan.

## Important limitations and safety

Remote viewing is not a guaranteed way to access every website. Sites can still require login, block automation, use CAPTCHA, restrict regions, or protect video using DRM. The tool does not intentionally defeat DRM, authentication, or other access controls. Use it only with websites you are permitted to access and view.

The API rejects common local/private IP address patterns to reduce server-side request forgery risk. Do not expose or share your remote viewer access key. Anyone who knows it can consume your Browserless quota.

## Standard iframe mode

The standard iframe cannot override a site's `X-Frame-Options` or Content Security Policy `frame-ancestors` directives. Browser security also prevents this page from inspecting cross-origin iframe content, so a load event does not prove that the page rendered visibly.

## Deployment

The project is connected to Vercel. Commits to the default branch should trigger a deployment. The advanced mode uses the Vercel Function at `/api/remote-view` and the `puppeteer-core` dependency.

## Run locally

The standard mode works by opening `index.html` in a browser. To test the advanced backend locally, use Vercel's local development workflow and set the two environment variables above. The API route requires Node.js and the `puppeteer-core` package.
