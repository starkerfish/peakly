# Peakly

**Your body has a pattern. We find it.**

Performance intelligence for gym athletes. 60-second daily check-in, AI readiness score, 6am morning email, and a personal Performance Fingerprint that unlocks after 30 days.

---

## Repository Structure

```
peakly/
├── index.html              ← Landing page + auth
├── css/
│   └── global.css          ← Shared styles
├── js/
│   ├── config.js           ← All API keys (edit this only)
│   ├── firebase.js         ← Firebase auth + Firestore
│   ├── gemini.js           ← Gemini AI scoring + reports
│   └── email.js            ← EmailJS daily reports
└── pages/
    ├── dashboard.html      ← Main app dashboard
    ├── checkin.html        ← Daily 8-question check-in
    ├── history.html        ← Score history + chart
    ├── fingerprint.html    ← Performance fingerprint (day 30+)
    └── weekly.html         ← Weekly AI report
```

---

## Setup (One Time)

### 1. Firebase Setup
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Select your **peakly** project
3. **Authentication** → Sign-in method → Enable **Email/Password**
4. **Firestore Database** → Create database → Start in **test mode**
5. In Firestore, go to **Rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /checkins/{checkinId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

### 2. API Keys
All keys are already configured in `js/config.js`. No changes needed.

---

## Deploy to GitHub Pages

### Step 1 — Create GitHub Repository
1. Go to [github.com](https://github.com) → Click **New repository**
2. Name it `peakly` (or anything you want)
3. Set to **Public**
4. Do NOT initialize with README (you already have files)
5. Click **Create repository**

### Step 2 — Upload Files
**Option A — Drag & Drop (easiest):**
1. Open your new repository on GitHub
2. Click **uploading an existing file**
3. Drag the entire `peakly` folder contents
4. Commit changes

**Option B — Git commands:**
```bash
git init
git add .
git commit -m "Initial Peakly launch"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/peakly.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages
1. In your repository → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** → **/ (root)**
4. Click **Save**
5. Wait 2 minutes → Your site is live at `https://YOURUSERNAME.github.io/peakly`

---

## Add Firebase Domain to Authorized Domains

After deploying, you must whitelist your GitHub Pages URL in Firebase:

1. Firebase Console → **Authentication** → **Settings** → **Authorized domains**
2. Click **Add domain**
3. Enter: `YOURUSERNAME.github.io`
4. Save

Without this step, login/signup will not work on your live site.

---

## Monetization (Stripe — Add Later)

When ready to add paid subscriptions:
1. Create a Stripe account at stripe.com
2. Create a $3/month subscription product
3. Replace the upgrade buttons with Stripe Checkout links
4. Use Stripe webhooks to update `plan: "pro"` in Firestore when payment succeeds

---

## Freemium Logic

- Users get **7 free check-ins** (configured in `js/config.js` → `FREE_CHECKIN_LIMIT`)
- After 7 check-ins, the paywall shows on `checkin.html`
- Change the limit anytime by editing `FREE_CHECKIN_LIMIT`

---

## What Gets Stored in Firebase

**`users` collection (one doc per user):**
- name, email, plan, createdAt, checkinCount, dayStreak, lastCheckin

**`checkins` collection (one doc per check-in):**
- uid, score, status, directive, warning
- sleep, soreness, motivation, mood, nutrition, hrv, stress, lastSession
- createdAt

---

Built with: Firebase, Gemini 1.5 Flash, EmailJS, vanilla HTML/CSS/JS.
No build tools required. No npm. Deploy anywhere.
