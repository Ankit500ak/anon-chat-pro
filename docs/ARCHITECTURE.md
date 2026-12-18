# Architecture — AnonChat Pro
## Levels
1. Presentation: apps/web (React 18 + Vite, bundled locally, no CDN)
2. Realtime: apps/server (Node.js + WebSocket, matching + ciphertext relay only)
3. Crypto: browser WebCrypto ECDH P-256 + AES-256-GCM (server cannot read messages)
4. Network: infra/tor (Tor v3 onion service, SOCKS off, app internal-only)
5. Deployment: infra/docker (read-only app, no logs, cap_drop ALL)
## Data flow
Tor Browser -> onion service -> server (matching) -> encrypted messages relayed -> stranger browser decrypts
## No-storage rule
No database, no accounts, no chat logs. Username exists only in memory during a session.
