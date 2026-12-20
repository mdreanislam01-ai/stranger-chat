# Stranger Talk

A random-stranger text chat (Bangla / English) that runs as a plain static site, so GitHub Pages can host it for free.

- **Hosting:** GitHub Pages (free) at `https://<user>.github.io/<repo>/`
- **Matching + messages:** free public MQTT-over-WebSocket brokers (see `assets/js/config.js`)
- **Privacy:** each chat is encrypted in the browser (ECDH P-256 + AES-GCM); the broker only sees ciphertext
- **No backend, no database, no build step**

## Change before launch

Edit `assets/js/config.js`:
- `siteName`, `contactEmail`
- `namespace`: make it unique so you share no users with other sites
- `reportEndpoint`: optional URL (Formspree, Google Apps Script) that receives reports with the last 40 messages

## Custom domain

GitHub does not give a free `.bd` domain. Options:
1. Use the free `user.github.io/repo` address.
2. Buy a domain, add a `CNAME` file containing it, and point DNS at GitHub Pages.

## Limits

- Public brokers have no uptime guarantee and no moderation. For real scale, move matching to a Cloudflare Worker + Durable Object (free tier) and keep this frontend.
- Bans are per browser (local block list). "Only Bangladesh" is a time-zone check, not verified.
