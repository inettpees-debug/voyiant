# Setup: Voyiant live (voyiant.com · app.voyiant.com · api.voyiant.com)

Stand: 16.12.2026. Frontends laufen auf **Cloudflare Workers (static assets)**,
die API auf einer **Hetzner-VM**. Diese Anleitung führt durch die Schritte,
die **außerhalb des Repos** passieren (Accounts, DNS, VM). Alles im Repo ist
vorbereitet: `wrangler.jsonc` (App + Site), `.env.production`, CORS-Allowlist,
systemd-Unit und Caddyfile in `deploy/`.

## Übersicht

| Stück | Wo | Wie |
| --- | --- | --- |
| Marketing-Site | Cloudflare Workers `voyiant-site` | Root-Verzeichnis `site/` |
| App | Cloudflare Workers `voyiant-app` | Root-Verzeichnis `/` |
| API | Hetzner-VM, systemd + Caddy | `api.voyiant.com` |

---

## 1. Cloudflare: Frontends

1. **Bestehendes Projekt** (baut die App): Worker umbenennen zu `voyiant-app`
   (Settings → Name). Root bleibt `/`, Build `npm run build`,
   Deploy `npx wrangler deploy`. Nach dem nächsten Push deployed es grün –
   die `wrangler.jsonc` in der Repo-Wurzel gehört dazu.
2. **Zweites Projekt anlegen:** Workers & Pages → Create → Workers →
   Git-Repository `inettpees-debug/voyiant` verbinden → **Root-Verzeichnis
   `site/`**, Build `npm run build`, Deploy `npx wrangler deploy`.
   Name: `voyiant-site` (muss zur `site/wrangler.jsonc` passen).
3. **Nach grünen Builds + geprüften Rechts-Texten** (Gate, s. unten):
   Custom Domains zuordnen –
   - `voyiant-site` → `voyiant.com` (+ optional `www.voyiant.com`)
   - `voyiant-app` → `app.voyiant.com`
   Cloudflare legt die DNS-Records automatisch an.

**Gate vor dem Public-Machen:** Impressum-Platzhalter füllen und die
TODO-Inett-Texte prüfen (Liste: Handoff §6.3) – die Seiten wären sonst live
mit ungeprüften Texten.

## 2. Hetzner: VM anlegen

1. [konsole.hetzner.com](https://konsole.hetzner.com) → New Project „voyiant“.
2. **Server:** CX22 (2 vCPU, 4 GB), Standort Falkenstein (DE),
   Image **Ubuntu 24.04**, SSH-Key hinterlegen (Password-Login bleibt aus).
3. **Firewall** (Cloud Firewall im Panel): nur Ports 22, 80, 443 frei geben.

## 3. VM: Software + API

Per SSH auf die VM (`ssh root@<VM-IP>`):

```bash
# Node 24 + Caddy (offizielle Paketquellen)
apt update && apt install -y curl ca-certificates
curl -fsSL https://deb.nodesource.com/setup_24.x | bash - && apt install -y nodejs
apt install -y debian-keyring debian-archive-keyring apt-transport-https gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
# build-essential: better-sqlite3 wird bei npm ci auf der VM kompiliert
apt update && apt install -y caddy git sqlite3 build-essential

# Code (read-only reicht; deployed wird aus dem Build)
useradd -m -s /bin/bash voyiant
su - voyiant
git clone https://github.com/inettpees-debug/voyiant.git /opt/voyiant  # als root, dann chown -R voyiant:voyiant /opt/voyiant
cd /opt/voyiant/server && npm ci && npm run build
exit

# Datenverzeichnis + Rechte
mkdir -p /var/lib/voyiant && chown voyiant:voyiant /var/lib/voyiant

# Secrets/Env (NICHT im Repo): /etc/voyiant.env
# BREVO_API_KEY: Brevo-Dashboard (SMTP & API -> API Keys v3). Mails laufen
# ueber die Brevo-API (kein eigener Mailserver); Double-Opt-in + Abmeldelink
# baut der Server selbst (server/src/mail.ts, routes/beta.ts).
cat > /etc/voyiant.env <<'EOF'
AUTH_SECRET=<openssl rand -hex 32 einsetzen>
DATA_DIR=/var/lib/voyiant
CORS_ORIGINS=https://voyiant.com,https://www.voyiant.com,https://app.voyiant.com
BREVO_API_KEY=<Brevo API-Key v3>
BREVO_SENDER_EMAIL=noreply@voyiant.com
BREVO_SENDER_NAME=Voyiant
BETA_BASE_URL=https://api.voyiant.com
EOF
chmod 600 /etc/voyiant.env

# Dienst + Proxy
cp /opt/voyiant/deploy/voyiant-api.service /etc/systemd/system/
cp /opt/voyiant/deploy/Caddyfile /etc/caddy/  # ersetzt die Beispiel-Datei
systemctl daemon-reload
systemctl enable --now voyiant-api caddy

# ---- SSH-Haertung: nur Schluessel, kein Passwort ----------------------
# (Hetzner-Basisimages erlauben sonst auch Root-Password-Login.)
sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sed -i 's/^#\?KbdInteractiveAuthentication.*/KbdInteractiveAuthentication no/' /etc/ssh/sshd_config
grep -q '^PasswordAuthentication no' /etc/ssh/sshd_config || echo 'PasswordAuthentication no' >> /etc/ssh/sshd_config
ssh-keygen -A   # Host-Keys, falls noch nicht vorhanden
systemctl restart ssh

# ---- Automatische Sicherheitsupdates (unattended-upgrades) -------------
apt install -y unattended-upgrades
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
# Nur Security-Updates (Ubuntu-Default der 50unattended-upgrades);
# bewusst keine automatischen Feature-Upgrades, Restarts passieren
# nur wenn noetig (vgl. /var/log/unattended-upgrades/).
```

## 4. Cloudflare: DNS für die API

DNS → Record hinzufügen: **A `api` → `<VM-IP>`** – als **DNS-only**
(graue Wolke!). Grund: Caddy braucht direkte Let's-Encrypt-Anfragen, und der
Server zählt `req.ip` selbst (Rate-Limit) – ein Cloudflare-Proxy würde beides
kaputtmachen, weil `trust proxy` nur dem lokalen Caddy vertraut (`loopback`).

## 5. Backups: lokal (VM-Cron) + außerhalb (Litestream → R2)

Lokale Tages-Sicherung auf der VM (schneller Notfallgriff, 14 Tage):

```bash
cat > /etc/cron.daily/voyiant-backup <<'EOF'
#!/bin/sh
mkdir -p /var/backups/voyiant
sqlite3 /var/lib/voyiant/plan-me-travel.sqlite ".backup /var/backups/voyiant/db-$(date +%F).sqlite"
find /var/backups/voyiant -name 'db-*.sqlite' -mtime +14 -delete
EOF
chmod +x /etc/cron.daily/voyiant-backup
```

### 5a. Off-site-Backup: Litestream → Cloudflare R2 (kontinuierlich)

Der Cron oben bleibt als lokale Sicherung; **außerhalb des Servers** repliziert
Litestream die SQLite-Datei laufend (WAL-Sync, Standard ~1/min) in einen
Cloudflare-R2-Bucket (Free Tier: 10 GB Speicher, keine Egress-Kosten → 0 €).
R2-Zugangsdaten nur auf der VM (`/etc/litestream`), nie im Repo.

```bash
# Einmalig im Cloudflare-Dashboard: R2 -> Manage API Tokens -> "Create API Token"
# (Object Read & Write, auf den Bucket begrenzt) → Access Key + Secret notieren.
apt install -y litestream   # oder binary von github.com/benbjohnson/litestream

cat > /etc/litestream.yml <<'EOF'
# <ACCOUNT_ID> und <KEY>/<SECRET> einsetzen; Bucket vorher im Dashboard anlegen
dbs:
  - path: /var/lib/voyiant/plan-me-travel.sqlite
    replicas:
      - type: s3
        provider: r2
        bucket: voyiant-db
        path: plan-me-travel
        endpoint: https://<ACCOUNT_ID>.r2.cloudflarestorage.com
        access-key-id: <KEY>
        secret-access-key: <SECRET>
        retention: 720h    # 30 Tage
        snapshot-interval: 24h
        sync-interval: 1min
EOF
chmod 600 /etc/litestream.yml
systemctl enable --now litestream
```

### 5b. Wiederherstellung einmal testen (und nach jedem größeren Stand)

```bash
# Voller Stand aus R2 nach /tmp holen (Voraussetzung: Dienst gestoppt oder Kopie)
sudo systemctl stop voyiant-api litestream
litestream restore -o /tmp/restore-test.sqlite s3://voyiant-db/plan-me-travel
sqlite3 /tmp/restore-test.sqlite 'PRAGMA integrity_check;'   # -> ok
sqlite3 /tmp/restore-test.sqlite 'SELECT status, count(*) FROM beta_signups GROUP BY status;'
sudo systemctl start litestream voyiant-api
```

Erwartung: `integrity_check` liefert `ok` und die Zeilenzahlen stimmen mit der
Live-DB überein. Der Test läuft einmal nach dem Setup und danach nach jedem
größeren Datenmodell-Umbau.

## 5c. Ausfall-Benachrichtigung: Monitor-Worker (Cloudflare, 0 €)

`monitor/` im Repo ist ein Worker mit Cron-Trigger (alle 5 min): prüft
`https://api.voyiant.com/health`, meldet Übergänge per Brevo-Mail an
`ALERT_TO` und bleibt sonst still. Läuft bewusst AUSSERHALB der Hetzner-VM.

```bash
cd monitor
npx wrangler kv namespace create MONITOR_KV   # Id in monitor/wrangler.jsonc eintragen
npx wrangler secret put BREVO_API_KEY        # derselbe Key wie auf der VM
npx wrangler deploy
```

## 6. Rauch-Test (nach allem)

- [ ] `https://api.voyiant.com/health` → `{"status":"ok",...}`
- [ ] `https://voyiant.com` → Marketing-Site, Impressum/Datenschutz erreichbar
- [ ] Beta-Formular absenden → „Du bist dabei!“ + Bestätigungsmail kommt an;
  Klick auf den Bestätigungslink → „Bestätigt – danke!“-Seite;
  Zeile in der DB: `sqlite3 /var/lib/voyiant/plan-me-travel.sqlite
  'SELECT email, status FROM beta_signups;'` → `confirmed`
- [ ] Abmeldelink aus der Mail → „Du wurdest abgemeldet“, Status `unsubscribed`
- [ ] Erneutes Absenden mit gleicher E-Mail → weiterhin „Du bist dabei!“
  (stilles Duplikat; `confirmed` bleibt ohne neue Mail)
- [ ] 6× hintereinander absenden → Rate-Limit (Formular zeigt ehrlichen Fehler)
- [ ] `https://app.voyiant.com` → App lädt; Konto anlegen → Anmeldung klappt
  (dann zeigt auch der Spiegel-Sync, dass die API verbunden ist)
- [ ] Monitor: `npx wrangler tail voyiant-monitor` zeigt die Cron-Läufe;
  kurz `systemctl stop voyiant-api` → nach max. 10 min Ausfall-Mail,
  danach `start` → Recovery-Mail

## Update-Pfad (später)

Codeänderungen: lokal committen/pushen → VM: `su - voyiant`, `cd
/opt/voyiant && git pull`, `cd server && npm ci && npm run build`, `sudo
systemctl restart voyiant-api`. **App** deployed bei jedem Push auf `main`
automatisch; **Site** hat kein Git-Auto-Deploy (s. §1 bzw. Handoff §2):
`cd site && npm run build && npx wrangler deploy`.
