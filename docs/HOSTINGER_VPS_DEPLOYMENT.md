# Hostinger VPS Deployment Guide — Aeromax Engineering

This guide covers deploying **Aeromax Engineering** (Next.js 16 + Prisma + Supabase + NextAuth v5) on a **Hostinger KVM VPS (Ubuntu 22.04 / 24.04 LTS)** with **PM2**, **Nginx** (rate limiting + security hardening), **Certbot SSL**, and **Hostinger Domain DNS** attachment.

---

## 1. Attach Your Hostinger Domain to the VPS (DNS Setup)

1. Find your VPS public IPv4 address in **Hostinger hPanel → VPS → Overview** (e.g. `203.0.113.10`).
2. In **hPanel → Domains → [Your Domain] → DNS / Nameservers**:
   - Ensure nameservers point to Hostinger (`ns1.dns-parking.com`, `ns2.dns-parking.com`) or your active DNS provider.
   - Delete any conflicting `A` records pointing to old hosting/parking IPs.
   - Add / update these **DNS Records**:

| Type | Name | Points to | TTL |
| :--- | :--- | :--- | :--- |
| `A` | `@` | `<YOUR_VPS_IPv4>` | `3600` (or `14400`) |
| `A` | `www` | `<YOUR_VPS_IPv4>` | `3600` (or `14400`) |
| `AAAA` *(optional)* | `@` | `<YOUR_VPS_IPv6>` | `3600` |

3. Verify DNS propagation from your local terminal or VPS:
   ```bash
   dig +short aeromaxengineering.com A
   dig +short www.aeromaxengineering.com A
   ```
   Wait until both return `<YOUR_VPS_IPv4>` before issuing SSL certificates in Step 5.

---

## 2. Initial VPS Provisioning & OS Hardening

SSH into your Hostinger VPS as `root` (or your initial user):

```bash
ssh root@<YOUR_VPS_IPv4>
```

### 2.1 Update packages & create a non-root deploy user
```bash
apt update && apt upgrade -y
adduser deploy
usermod -aG sudo deploy

# Copy SSH authorized keys to the new user
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

### 2.2 Configure UFW Firewall (only SSH, HTTP, HTTPS)
```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
ufw status
```
> Port `3000` is intentionally **not** opened in UFW. PM2 binds Next.js to `127.0.0.1:3000` so all public traffic must pass through Nginx.

### 2.3 Install Fail2ban (SSH & Nginx brute-force protection)
```bash
apt install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

### 2.4 Install Node.js 22 LTS, PM2, and Nginx
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
apt install -y nodejs nginx git certbot python3-certbot-nginx

npm install -g pm2
node -v   # v22.x
pm2 -v
```

---

## 3. Clone Repository & Configure Environment

Switch to the `deploy` user:

```bash
su - deploy
sudo mkdir -p /var/www/aeromax
sudo chown -R deploy:deploy /var/www/aeromax
git clone <YOUR_GIT_REPO_URL> /var/www/aeromax
cd /var/www/aeromax
```

### 3.1 Generate Production Secrets
Generate a 32-byte `AUTH_SECRET` and a bcrypt hash for your admin password:

```bash
# 1. Generate AUTH_SECRET
openssl rand -hex 32

# 2. Generate ADMIN_PASSWORD_HASH (replace YOUR_STRONG_PASSWORD)
node -e "console.log(require('bcryptjs').hashSync('YOUR_STRONG_PASSWORD', 10))"
```

### 3.2 Create `.env.production` (and `.env` for Prisma CLI)
```bash
nano /var/www/aeromax/.env.production
```
Populate with your production values:

```env
NODE_ENV=production

# Supabase PostgreSQL (PgBouncer Pooler :6543 + Direct :5432)
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
SUPABASE_STORAGE_BUCKET="aeromax-media"

# NextAuth v5 (REQUIRED in production - auth.ts fails closed if omitted)
AUTH_SECRET="<paste-openssl-rand-hex-32-output>"
NEXTAUTH_URL="https://aeromaxengineering.com"
AUTH_URL="https://aeromaxengineering.com"

# Admin Credentials
ADMIN_EMAIL="admin@aeromaxengineering.com"
ADMIN_PASSWORD_HASH="<paste-bcrypt-hash>"
```

Secure permissions and symlink `.env` so Prisma CLI picks it up:
```bash
chmod 600 /var/www/aeromax/.env.production
ln -sf /var/www/aeromax/.env.production /var/www/aeromax/.env
```

### 3.3 Install Dependencies, Generate Prisma Client & Build
```bash
cd /var/www/aeromax
npm ci
npx prisma generate
npx prisma db push   # or: npx prisma migrate deploy
npm run build
```

---

## 4. Start & Persist the App with PM2

This repository includes [`ecosystem.config.cjs`](../ecosystem.config.cjs), configured to bind Next.js to `127.0.0.1:3000` in `fork` mode (`instances: 1`) so in-memory rate-limit trackers in `lib/rate-limit.ts` remain consistent across requests.

```bash
mkdir -p /var/www/aeromax/logs
pm2 start ecosystem.config.cjs --env production
pm2 status
```

Enable PM2 auto-start on server reboot:
```bash
pm2 save
pm2 startup
# Copy and run the `sudo env PATH=...` command printed by `pm2 startup`
```

---

## 5. Configure Nginx & Free Let's Encrypt SSL

### 5.1 Audit Global Nginx Variables First (Multi-App VPS)
If your VPS already defines global Nginx settings in `/etc/nginx/nginx.conf` or `/etc/nginx/conf.d/*.conf`, inspect them before editing the site file so you don't create duplicate `limit_req_zone` or conflicting directives:

```bash
sudo nginx -T | grep -E "limit_req_zone|limit_conn_zone|client_max_body_size|server_tokens|ssl_protocols|gzip"
```

Verify that globally (or in `/etc/nginx/sites-available/aeromax`):
- `server_tokens off;` is active.
- `client_max_body_size` is at least `15M` (Nginx defaults to `1m`, which will reject >1MB uploads in `actions/upload.ts` with `413`).
- `limit_req_zone` zones (`aeromax_auth`, `aeromax_general`) and `limit_conn_zone` (`aeromax_conn`) are defined **once** in `http {}` (either globally in `/etc/nginx/conf.d/rate-limits.conf` or at the top of `/etc/nginx/sites-available/aeromax`, never duplicated).

### 5.2 Install or Merge the Repository Nginx Config
```bash
sudo cp /var/www/aeromax/deploy/nginx/aeromax.conf /etc/nginx/sites-available/aeromax
sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/aeromax /etc/nginx/sites-enabled/aeromax
```

> **Note for initial SSL issuance:** Before Certbot generates `/etc/letsencrypt/live/aeromaxengineering.com/` files, comment out the `ssl_certificate*` and `include /etc/letsencrypt/*` lines (or run Certbot with `--nginx` on a minimal port 80 block first), then restore the HTTPS block and run:

```bash
sudo certbot --nginx -d aeromaxengineering.com -d www.aeromaxengineering.com
sudo nginx -t
sudo systemctl reload nginx
```

Verify Certbot auto-renewal timer:
```bash
sudo systemctl status certbot.timer
```

---

## 6. Post-Deploy Verification & Zero-Downtime Updates

### 6.1 Verify Security & Rate Limiting
1. **Confirm port 3000 is not publicly exposed** (from your local machine):
   ```bash
   curl -I --connect-timeout 3 http://<YOUR_VPS_IPv4>:3000
   # Expected: connection timeout / refused
   ```
2. **Confirm security headers & hidden `X-Powered-By`**:
   ```bash
   curl -I https://aeromaxengineering.com
   # Expect: Strict-Transport-Security, X-Frame-Options: DENY, X-Content-Type-Options: nosniff
   # Expect NO X-Powered-By or Server version
   ```
3. **Confirm `/admin` has `X-Robots-Tag: noindex, nofollow`**:
   ```bash
   curl -I https://aeromaxengineering.com/admin/login
   ```
4. **Confirm Nginx rate limiting on `/api/auth`** (6+ rapid POST requests should return `429`):
   ```bash
   for i in {1..8}; do curl -s -o /dev/null -w "%{http_code}\n" -X POST https://aeromaxengineering.com/api/auth/callback/credentials; done
   ```

### 6.2 Standard Redeploy Workflow
```bash
cd /var/www/aeromax
git pull origin main
npm ci
npx prisma generate
npm run build
pm2 reload ecosystem.config.cjs --env production
```
