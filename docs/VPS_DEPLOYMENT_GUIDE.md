# EduRank Odisha — Complete Fresh VPS Deployment Guide

This step-by-step guide is designed for beginners deploying **EduRank Odisha** onto a fresh Linux VPS (Ubuntu 22.04 or 24.04) from providers like **Hostinger, DigitalOcean, Hetzner, Linode, or AWS**.

---

## 📌 Prerequisites & Information Needed

Before you begin, have the following details ready:
- **Server IP Address** (e.g. `123.45.67.89`)
- **Server Root Password** (or SSH Key)
- **Your Domain Name** (e.g. `edurankodisha.in`)

---

## Step 1: Connect Your Domain to the VPS (DNS Setup)

Go to your domain registrar (GoDaddy, Namecheap, Hostinger, Cloudflare, etc.) and open **DNS Management**. Add or update these two records:

| Type | Name / Host | Value / Target | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `YOUR_VPS_IP` (e.g. `123.45.67.89`) | Automatic / 300 |
| **CNAME** | `www` | `yourdomain.com` (e.g. `edurankodisha.in`) | Automatic / 300 |

> ⏳ *DNS propagation usually takes 5 to 30 minutes.*

---

## Step 2: Connect to Your VPS via SSH

Open **PowerShell** or **Terminal** on your computer and run:

```bash
ssh root@YOUR_VPS_IP
```
Enter your VPS root password when prompted.

---

## Step 3: Install Essential Software on the VPS

Run the following commands one by one to update the server and install Node.js (v22 LTS), Git, and build tools:

```bash
# 1. Update system packages
sudo apt update && sudo apt upgrade -y

# 2. Install Git, curl, and essential tools
sudo apt install -y git curl wget build-essential

# 3. Install Node.js (v22 LTS)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# 4. Verify Node and NPM installation
node -v
npm -v

# 5. Install PM2 globally (Process Manager to keep your site online 24/7)
sudo npm install -g pm2
```

---

## Step 4: Install and Set Up PostgreSQL Database

1. **Install PostgreSQL:**
   ```bash
   sudo apt install -y postgresql postgresql-contrib
   sudo systemctl enable postgresql
   sudo systemctl start postgresql
   ```

2. **Create the Database and Database User:**
   Log into the PostgreSQL shell:
   ```bash
   sudo -u postgres psql
   ```

   Run these SQL commands inside the PostgreSQL prompt (replace `YourStrongDbPassword123!` with a secure password):
   ```sql
   CREATE DATABASE edurank;
   CREATE USER edurank WITH ENCRYPTED PASSWORD 'YourStrongDbPassword123!';
   GRANT ALL PRIVILEGES ON DATABASE edurank TO edurank;
   ALTER DATABASE edurank OWNER TO edurank;
   \q
   ```

---

## Step 5: Install Caddy Web Server (Automatic Free SSL/HTTPS)

Caddy automatically issues and renews free SSL certificates (HTTPS) with zero configuration headaches.

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLF 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLF 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

---

## Step 6: Clone and Configure the Application

1. **Clone the Project to `/var/www/edurank`:**
   ```bash
   sudo mkdir -p /var/www
   cd /var/www
   git clone YOUR_GIT_REPOSITORY_URL edurank
   cd edurank
   ```
   *(Or if you are uploading files directly, upload the folder contents to `/var/www/edurank`).*

2. **Install Node Dependencies:**
   ```bash
   npm install
   ```

3. **Create the Production Environment File (`.env`):**
   ```bash
   nano .env
   ```
   Paste the following configuration (replace placeholders with your real domain and database password):

   ```env
   DATABASE_URL="postgresql://edurank:YourStrongDbPassword123!@127.0.0.1:5432/edurank?schema=public"
   NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
   ADMIN_EMAIL="admin@yourdomain.com"
   ADMIN_PASSWORD="ChooseAStrongAdminPassword"
   ADMIN_SESSION_SECRET="e9f1a23847c1b590e8d32a4f786910cb45a2781e938f29401cb298371059f81a"
   ```
   *(Press `Ctrl + O` then `Enter` to save, and `Ctrl + X` to exit nano).*

4. **Deploy Database Schema and Seed Data:**
   ```bash
   npx prisma migrate deploy
   npm run prisma:generate
   ```

5. **Build the Next.js Production App:**
   ```bash
   npm run build
   ```

---

## Step 7: Start the App with PM2 (24/7 Uptime & Auto-Restart)

1. **Start EduRank:**
   ```bash
   npm run pm2:start
   ```

2. **Configure PM2 to Start Automatically on VPS Reboot:**
   ```bash
   pm2 startup
   ```
   *(Copy and paste the exact command line PM2 outputs, then run:)*
   ```bash
   pm2 save
   ```

Now, even if your VPS restarts or reboots, EduRank will boot back up automatically.

---

## Step 8: Configure Caddy Reverse Proxy & Enable HTTPS

1. **Edit the Caddyfile:**
   ```bash
   sudo nano /etc/caddy/Caddyfile
   ```

2. **Delete the default content and paste:**
   ```caddyfile
   yourdomain.com, www.yourdomain.com {
       reverse_proxy 127.0.0.1:3000
   }
   ```
   *(Replace `yourdomain.com` with your real domain name, e.g. `edurankodisha.in`).*

3. **Reload Caddy:**
   ```bash
   sudo systemctl reload caddy
   ```

Caddy will automatically contact Let's Encrypt, issue a free SSL certificate, and serve your site over **`https://yourdomain.com`** securely!

---

## 🛠️ Daily Management Cheat Sheet

Keep these commands handy for maintaining your server:

| What you want to do | Command on VPS |
| :--- | :--- |
| **Check App Status** | `pm2 status` |
| **View Live Logs** | `npm run pm2:logs` (or `pm2 logs edurank`) |
| **Restart Application** | `npm run pm2:restart` |
| **Stop Application** | `npm run pm2:stop` |
| **Monitor CPU / Memory** | `pm2 monit` |
| **Update Code from Git** | `cd /var/www/edurank && git pull && npm run build && npm run pm2:restart` |
| **Restart Web Server** | `sudo systemctl restart caddy` |
| **Check Web Server Status**| `sudo systemctl status caddy` |
