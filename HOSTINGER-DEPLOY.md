# Hostinger Deployment Guide — `demo.habbitobd.com`

এই প্রজেক্টটি (`habbitobd`) Hostinger-এ **`demo.habbitobd.com`** সাবডোমেইনে লাইভ ডেপ্লয় করার জন্য প্রস্তুত করা হয়েছে:
- `package.json`-এ `postinstall` (`prisma generate`) ও `build` (`prisma generate && prisma db push && tsx prisma/seed-if-empty.ts && next build`) যুক্ত করা হয়েছে।
- প্রথমবার খালি ডেটাবেসে ডেপ্লয় করলে `prisma/seed-if-empty.ts` স্বয়ংক্রিয়ভাবে সব টেবিল, ১৬টি প্রোডাক্ট, ক্যাটাগরি, শিপিং জোন ও ডিফল্ট অ্যাডমিন অ্যাকাউন্ট তৈরি করে নেবে। পরবর্তী রি-ডেপ্লয়ে লাইভ ডেটা (অর্ডার, কাস্টমার, কাস্টম প্রোডাক্ট) মুছে যাবে না।

> **গুরুত্বপূর্ণ:** এটি একটি Full-Stack Next.js (App Router + API Routes + Prisma SQLite) অ্যাপ্লিকেশন। তাই Hostinger-এ **Business / Cloud Web Hosting (Node.js Web Apps সাপোর্টসহ)** অথবা **Hostinger VPS** লাগবে। শুধু PHP-ভিত্তিক বেসিক Single Shared Hosting-এ Node.js সার্ভার চলে না।

---

## ১. DNS সাবডোমেইন সেটআপ (`demo.habbitobd.com`)

### যদি Hostinger Managed Node.js Hosting (Business / Cloud) ব্যবহার করেন:
1. **hPanel → Domains → habbitobd.com → DNS / Nameservers** অথবা **Websites → Create / Migrate Website / Node.js App** এ যান।
2. সাবডোমেইন `demo.habbitobd.com` তৈরি করলে Hostinger স্বয়ংক্রিয়ভাবে A/CNAME ও SSL যুক্ত করে দেয়।
3. যদি ডোমেইন Cloudflare বা অন্য কোথাও থাকে, তাহলে Hostinger থেকে পাওয়া Server IP-তে `A` রেকর্ড (`Name: demo`, `Content: <Server-IP>`) যোগ করুন।

### যদি Hostinger VPS ব্যবহার করেন:
- আপনার ডোমেইন DNS (hPanel বা Cloudflare)-এ নিচের রেকর্ডটি যোগ করুন:
  - **Type:** `A`
  - **Name:** `demo`
  - **IPv4 Address:** আপনার Hostinger VPS-এর পাবলিক IP
  - **TTL:** Auto / 300s

---

## ২. Hostinger hPanel Managed Node.js Web App — প্রথমে Temporary Domain, পরে Main Domain (ধাপে ধাপে)

এই প্রজেক্টটি (`src/lib/site-url.ts`) রিকোয়েস্টের `Host` হেডার থেকে ডায়নামিকভাবে ডোমেইন চিনে নেয়—তাই **আপনি এখন Hostinger-এর অস্থায়ী Temporary Domain-এ (`*.hostingersite.com`) ডেপ্লয় করলে এবং পরে মেইন ডোমেইন (`habbitobd.com` বা `demo.habbitobd.com`) কানেক্ট করলেও কোনো কোড/বিল্ড ছাড়াই অটোমেটিক মেইন ডোমেইনে চলবে।**

### ধাপ ক — এখন Temporary Domain-এ ম্যানুয়ালি ZIP আপলোড
1. Hostinger **hPanel → Websites → Add Website → Node.js Apps** খুলুন।
2. ডোমেইন সিলেকশনে **"Use temporary domain"** (বা Hostinger-এর অটো-জেনারেটেড টেম্পোরারি প্রিভিউ ডোমেইন) নির্বাচন করুন।
3. সোর্স হিসেবে **Upload ZIP / Manual Upload** সিলেক্ট করে `habbitobd-hostinger-deploy.zip` আপলোড করুন (এতে `package.json`, `prisma/dev.db`, `.env`, `scripts/start-prod.mjs`, `src/`, ও `public/images/` সব প্রস্তুত আছে)।
4. **Framework & Build Settings**:
   - **Framework Preset**: `Next.js`
   - **Node.js Version**: `20.x` বা `22.x` (LTS)
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
   - **`PORT`**: খালি রাখুন / হার্ডকোড করবেন না।
5. **Environment Variables** (যদি উইজার্ডে আলাদা বক্স দেখায়):
   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="এখানে-কমপক্ষে-৩২-অক্ষরের-একটি-শক্তিশালী-র‍্যান্ডম-স্ট্রিং-দিন"
   NEXT_PUBLIC_SITE_URL=""
   RESEND_API_KEY=""
   MAIL_FROM="Habbito BD <orders@habbitobd.com>"
   ```
   *(নোট: `NEXT_PUBLIC_SITE_URL=""` খালি রাখলে Temporary ও Main ডোমেইন দুই জায়গাতেই অটো-ডিটেক্ট হবে।)*
6. **Deploy** চাপুন। লাইভ হলে Hostinger-এর দেওয়া অস্থায়ী লিংক এবং `<temporary-url>/api/health` ও `/admin` যাচাই করুন।

### ধাপ খ — পরে Main Domain (`habbitobd.com` / `demo.habbitobd.com`) ও GitHub কানেক্ট
1. **Main Domain কানেক্ট**: Hostinger **hPanel → আপনার Node.js Web App → Domain / Settings → Connect Domain / Change Domain** থেকে `habbitobd.com` (বা `demo.habbitobd.com`) যুক্ত করুন। ডোমেইন কানেক্ট ও SSL সক্রিয় হওয়ার সাথে সাথেই সাইট মেইন ডোমেইনে চলে আসবে। চাইলে তখন Environment Variables-এ `NEXT_PUBLIC_SITE_URL="https://habbitobd.com"` সেট করে দিতে পারেন।
2. **GitHub Auto-Deploy যুক্ত করা**: Hostinger **Node.js Web App → Deployments / Git** সেকশনে **Connect with GitHub** দিয়ে `shafayetahmed80-eng/habbitobd` (`main` ব্র্যাঞ্চ) লিংক করুন। এরপর প্রতি `git push`-এ সাইট অটো আপডেট হবে।

> **SQLite ও রি-ডেপ্লয় সতর্কতা (Managed Node.js Web App):** ডেমো (`demo.habbitobd.com`) হিসেবে SQLite সম্পূর্ণ জিরো-কনফিগভাবে কাজ করবে। তবে Managed Node.js Web App-এ প্রতিবার নতুন করে কোড রি-ডেপ্লয় করলে কন্টেইনার ফাইল (`dev.db` ও নতুন আপলোডেড ছবি) রিসেট হতে পারে—তাই টেস্ট অর্ডার/ডাটা রাখতে চাইলে রি-ডেপ্লয়ের আগে **Admin → System & Backup → Download JSON Backup** ডাউনলোড করে রাখবেন (এবং ভবিষ্যতে স্থায়ী প্রোডাকশনের জন্য PostgreSQL/MySQL বা Hostinger VPS ব্যবহার করা সবচেয়ে ভালো)।

---

## ৩. উপায় খ — Hostinger VPS (Ubuntu 22.04 / 24.04 + PM2 + Nginx + SSL)

যদি আপনার Hostinger VPS থাকে, SSH দিয়ে লগইন করে নিচের ধাপগুলো চালান:

### ধাপ ১: Node.js 20+, Git, Nginx ও PM2 ইনস্টল
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git nginx certbot python3-certbot-nginx
sudo npm install -g pm2
```

### ধাপ ২: GitHub থেকে ক্লোন ও `.env` তৈরি
```bash
sudo mkdir -p /var/www/demo.habbitobd.com
sudo chown -R $USER:$USER /var/www/demo.habbitobd.com
git clone https://github.com/shafayetahmed80-eng/habbitobd.git /var/www/demo.habbitobd.com
cd /var/www/demo.habbitobd.com

GEN_SECRET=$(openssl rand -hex 32)
cat << EOF > .env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="${GEN_SECRET}"
NEXT_PUBLIC_SITE_URL="https://demo.habbitobd.com"
RESEND_API_KEY=""
MAIL_FROM="Habbito BD <orders@habbitobd.com>"
EOF
```

### ধাপ ৩: ডিপেনডেন্সি, বিল্ড ও PM2 চালু
```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```
*(এখানে `ecosystem.config.cjs` অ্যাপটিকে `127.0.0.1:3000`-এ প্রোডাকশন মোডে চালু করবে।)*

### ধাপ ৪: Nginx Reverse Proxy + ফ্রি Let's Encrypt SSL
```bash
sudo tee /etc/nginx/sites-available/demo.habbitobd.com > /dev/null << 'EOF'
server {
    listen 80;
    server_name demo.habbitobd.com;

    client_max_body_size 15M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/demo.habbitobd.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d demo.habbitobd.com
```

### ধাপ ৫: পরবর্তীতে নতুন আপডেট পুশ করলে সার্ভার আপডেট
```bash
cd /var/www/demo.habbitobd.com
git pull origin main
npm install
npm run build
pm2 restart habbitobd-demo
```

---

## ৪. লাইভ হওয়ার পর করণীয় সিকিউরিটি চেকলিস্ট
1. `https://demo.habbitobd.com/api/health` ওপেন করে দেখুন `{"ok":true,"productCount":16,"categoryCount":16}` আসে কিনা।
2. `https://demo.habbitobd.com/admin`-এ গিয়ে সিডেড অ্যাডমিন অ্যাকাউন্ট (`habbitoclothing@gmail.com`) দিয়ে লগইন করুন এবং **নিরাপত্তার জন্য দ্রুত অ্যাডমিন পাসওয়ার্ড পরিবর্তন করুন**।
3. `Admin → System & Backup` থেকে নিয়মিত SQLite ডেটা JSON ব্যাকআপ ডাউনলোড করতে পারেন।
4. ভলিউম/পার্সিস্টেন্স নোট: `prisma/dev.db` এবং `public/uploads/*` লোকাল ডিস্কে সেভ হয়—Hostinger Node.js App বা VPS-এ এটি ডিস্কেই পার্সিস্ট থাকে, তবে বড় স্কেলে গেলে পরবর্তীতে PostgreSQL ও Cloud Object Storage (S3/R2)-এ মাইগ্রেট করা সহজ।
