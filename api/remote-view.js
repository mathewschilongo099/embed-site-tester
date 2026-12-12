const puppeteer = require("puppeteer-core");

const SESSION_MS = 120000;

function validPublicHostname(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
  if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80:")) return false;

  const parts = host.split(".");
  if (parts.length === 4 && parts.every((part) => /^\d+$/.test(part))) {
    const ip = parts.map(Number);
    if (ip.some((n) => n < 0 || n > 255)) return false;
    const [a, b] = ip;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    return true;
  }
  return true;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const expectedKey = process.env.REMOTE_VIEWER_PASSWORD;
  const token = process.env.BROWSERLESS_TOKEN;
  if (!expectedKey || !token) {
    return res.status(503).json({
      error: "Remote viewer is not configured. Add BROWSERLESS_TOKEN and REMOTE_VIEWER_PASSWORD in Vercel environment variables."
    });
  }

  const body = req.body || {};
  if (typeof body.accessKey !== "string" || body.accessKey !== expectedKey) {
    return res.status(401).json({ error: "Remote viewer access key is incorrect." });
  }

  let target;
  try {
    target = new URL(String(body.url || ""));
    if (!["http:", "https:"].includes(target.protocol) || !validPublicHostname(target.hostname)) {
      throw new Error("unsupported address");
    }
  } catch {
    return res.status(400).json({ error: "Enter a valid public website address using HTTP or HTTPS." });
  }

  let browser;
  try {
    browser = await puppeteer.connect({
      browserWSEndpoint: `wss://production-ams.browserless.io?token=${encodeURIComponent(token)}&timeout=${SESSION_MS}`,
      defaultViewport: { width: 1365, height: 850 }
    });

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(45000);
    await page.goto(target.href, { waitUntil: "domcontentloaded", timeout: 45000 });

    const cdp = await page.createCDPSession();
    const { liveURL, error: liveError } = await cdp.send("Browserless.liveURL", {
      interactable: true,
      showBrowserInterface: true,
      resizable: true,
      timeout: SESSION_MS
    });
    if (liveError || !liveURL) throw new Error(liveError || "Remote browser did not return a viewer link.");

    const reconnect = await cdp.send("Browserless.reconnect", { timeout: SESSION_MS });
    if (reconnect.error || !reconnect.browserWSEndpoint) {
      throw new Error(reconnect.error || "Remote browser could not be kept alive.");
    }

    await browser.disconnect();
    browser = null;
    return res.status(200).json({ viewerUrl: liveURL, expiresInSeconds: SESSION_MS / 1000 });
  } catch (error) {
    if (browser) {
      try { await browser.close(); } catch (_) {}
    }
    console.error("Remote viewer launch failed:", error && error.message);
    return res.status(502).json({
      error: "Could not start the remote browser. Check the Browserless token, usage quota, or whether the target site allows access."
    });
  }
};
