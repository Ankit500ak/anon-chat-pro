# AnonChat Pro
Anonymous random 1-to-1 text chat. No signup, username only. End-to-end encrypted. Built for Tor onion service deployment.
## Tech
React 18 + Vite | Node.js + WebSocket | WebCrypto ECDH + AES-256-GCM | Docker | Tor v3
## Architecture
See docs/ARCHITECTURE.md — apps/web, apps/server, packages/shared, infra/tor, infra/docker
## Run locally
npm install && npm run build && npm start
Open http://127.0.0.1:3000 in two tabs.
## Deploy on Tor
docker compose up -d --build — see DEPLOY-TOR-SECURE.md
## Safety
Text only, 18+, report/block, no logs, no database, no third-party requests.
