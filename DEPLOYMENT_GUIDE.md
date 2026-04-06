# Deployment Guide — wisenetic-size-chart

This guide walks you through deploying your Shopify app to production and submitting it for App Store review.

---

## Step 1 — Deploy to Railway (Recommended)

Railway provides a free tier with an HTTPS domain, which is all you need to start.

### 1.1 Sign Up
Go to [railway.app](https://railway.app) and sign up with your GitHub account.

### 1.2 Create a New Project
1. Click **New Project** → **Deploy from GitHub repo**
2. Select your `wisenetic-size-chart` repository
3. Railway will auto-detect it as a Node.js project

### 1.3 Add a PostgreSQL Database
1. In your Railway project, click **+ New** → **Database** → **Add PostgreSQL**
2. Once created, click the database → **Connect** tab
3. Copy the **DATABASE_URL** (e.g. `postgresql://postgres:...@...railway.app:5432/railway`)

### 1.4 Set Environment Variables
In Railway → your app service → **Variables** tab, add the following:

| Variable | Value |
|---|---|
| `SHOPIFY_API_KEY` | From your Partner Dashboard → App → API credentials |
| `SHOPIFY_API_SECRET` | From your Partner Dashboard → App → API credentials |
| `SCOPES` | `read_products` |
| `DATABASE_URL` | PostgreSQL connection URL from step 1.3 |
| `NODE_ENV` | `production` |

### 1.5 Set Start Command
In Railway → app service → **Settings** → **Start command**:
```
npm run docker-start
```

### 1.6 Get Your Live Domain
Railway will give you a domain like `https://wisenetic-size-chart-production.up.railway.app`.
You can also add a custom domain in the **Settings** tab.

---

## Step 2 — Update shopify.app.toml

Replace the placeholder URLs with your actual Railway domain:

```toml
application_url = "https://YOUR-RAILWAY-DOMAIN.up.railway.app"

[auth]
redirect_urls = [ "https://YOUR-RAILWAY-DOMAIN.up.railway.app/api/auth" ]

[app_proxy]
url = "https://YOUR-RAILWAY-DOMAIN.up.railway.app/api/storefront"
subpath = "wisenetic-size-chart"
prefix = "apps"
```

---

## Step 3 — Deploy Config and Extension to Shopify

Run these commands from your local project:

```bash
cd /var/www/html/shopify/wisenetic-size-chart

# Push updated config + theme extension to Shopify
npm run deploy
```

This will push:
- Updated webhook registrations (including the 3 GDPR webhooks)
- Updated access scopes (`read_products`)
- Your theme app extension (size-chart-block)

---

## Step 4 — Partner Dashboard App Listing

Go to [partners.shopify.com](https://partners.shopify.com) → **Apps** → your app → **App listing**.

### Required Fields

| Field | Notes |
|---|---|
| **App name** | e.g. "Wisenetic Size Chart" |
| **Short description** | Max 160 chars. e.g. "Add beautiful, customizable size charts to your product pages in minutes." |
| **Full description** | Explain features, benefits, supported themes |
| **App icon** | 1200×1200 px PNG (no rounded corners — Shopify rounds them) |
| **Screenshots** | Minimum 3, size 1600×1200 px. Show the admin UI and storefront button |
| **Privacy Policy URL** | Must be a publicly accessible page. See below ↓ |
| **Pricing** | Choose Free / Freemium / Paid. Must use Shopify Billing API for any charges |
| **Category** | → Store design → Size charts |

### Generating a Free Privacy Policy
Use [app-privacy-policy-generator.firebaseapp.com](https://app-privacy-policy-generator.firebaseapp.com) or [privacypolicygenerator.info](https://privacypolicygenerator.info).

Key things to include:
- You collect **shop domain** and **session token** only
- You do **not** collect or store customer personal data
- Data is deleted when the merchant uninstalls the app (via shop/redact webhook)
- Contact email for data requests

Host the privacy policy on a simple page (GitHub Pages, Notion public page, or any website).

---

## Step 5 — Configure & Test GDPR Webhooks

GDPR Webhooks are required for App Store listing but **cannot** be configured in `shopify.app.toml`. You must configure them manually in the Partner Dashboard.

1. Go to Partner Dashboard → your app → **App setup**
2. Scroll down to **GDPR mandatory webhooks** section
3. Enter your live endpoints using your new domain:
   - **Customer data request endpoint**: `https://YOUR-RAILWAY-DOMAIN.up.railway.app/webhooks/customers/data_request`
   - **Customer data erasure endpoint**: `https://YOUR-RAILWAY-DOMAIN.up.railway.app/webhooks/customers/redact`
   - **Shop data erasure endpoint**: `https://YOUR-RAILWAY-DOMAIN.up.railway.app/webhooks/shop/redact`
4. Save your changes

To test that they work:
1. Go to Partner Dashboard → your app → **Extensions** → **Webhooks**
2. Find each GDPR webhook topic and click **Send test notification**
3. Confirm your app returns HTTP **200** for all three.

---

## Step 6 — Submit for App Review

1. In Partner Dashboard → your app listing → click **Submit for review**
2. Fill in the **testing instructions** for the Shopify reviewer:
   - How to install the app
   - How to create a size chart
   - How to assign it to a product
   - How to see it on the storefront
3. Shopify typically reviews within **1–7 business days**

---

## Checklist Before Submitting

- [ ] App is deployed and accessible at a live HTTPS URL
- [ ] `shopify.app.toml` URLs updated with real domain
- [ ] `npm run deploy` successfully ran (webhooks + extension deployed)
- [ ] All 3 GDPR webhooks return HTTP 200 when tested
- [ ] Privacy Policy URL is live and accessible
- [ ] App listing has icon, 3+ screenshots, short + long description
- [ ] Pricing model selected (Free recommended to start)
- [ ] Testing instructions written for the reviewer
