# Secure Tor Deployment — AnonChat Pro
## Architecture
Tor Browser -> Tor network -> .onion service (tor container) -> app container (internal network only)
App has NO public port, NO internet access, NO logs, read-only filesystem.
## Deploy
docker compose up -d --build
docker compose exec tor cat /var/lib/tor/anonchat/hostname
That prints your .onion address. Share only that.
## Your own safety (operator OPSEC)
- Run it on a VPS, not your home PC/home IP
- Pay and register in a way you are comfortable being linked to; do not assume anonymity from payment alone
- Access server only over SSH key, disable password login, keep system updated
- Never open the .onion from your normal browser/profile; use Tor Browser
- Never put your name, email, analytics, ads, or third-party fonts/scripts in the site
- Keep logs off (already set), back up only the tor-data volume keys securely; losing them loses the .onion address
- Text-only + report + 18+ gate stay on. If abuse reports come, shut it down and review
## SOCKS note
SocksPort is 0 in torrc because this is a hidden service, not a proxy. Users connect with Tor Browser; the app never makes outbound connections.
