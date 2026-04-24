# BFHL Project — Deployment Guide

## Quick Summary

**Backend:** Deploy Node.js API to Render, Railway, or Vercel  
**Frontend:** Deploy React app to Vercel, Netlify, or same platform  
**GitHub:** Push code to public repo for submission  

---

## Step 1: Push to GitHub

### Create a new public repository

1. Go to https://github.com/new
2. Name: `srm-fullstack-challenge`
3. Make it **Public**
4. Click **Create repository**

### Initialize and push

```bash
cd c:\Users\Varun\srm-fullstack-challenge
git init
git add .
git commit -m "Initial commit: BFHL full stack challenge"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/srm-fullstack-challenge.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## Step 2: Deploy Backend API

### Option A: Render (Recommended)

**1. Create Render Account**
- Go to https://render.com
- Sign up (free tier available)

**2. Create New Web Service**
- Click **New +** → **Web Service**
- Connect GitHub repository: `srm-fullstack-challenge`
- Select branch: `main`

**3. Configure**
- Name: `bfhl-backend` (or any name)
- Environment: `Node`
- Build Command: `npm install`
- Start Command: `node backend/server.js`
- Region: Choose closest to you
- Pricing: **Free** tier (5 concurrent requests)

**4. Deploy**
- Click **Deploy**
- Wait 2-3 minutes for build
- Copy the URL (e.g., `https://bfhl-backend.onrender.com`)

**Test it:**
```bash
curl -X GET https://bfhl-backend.onrender.com/bfhl
# Should return: {"operation_code": 1}
```

---

### Option B: Railway

**1. Go to https://railway.app**
- Sign up with GitHub

**2. New Project**
- Click **New Project** → **Deploy from GitHub**
- Select `srm-fullstack-challenge` repo

**3. Configure**
- Add environment variable:
  - Key: `PORT`
  - Value: `3000`
- Start command in `Procfile`:
  ```
  web: cd backend && npm install && node server.js
  ```

**4. Deploy**
- Railway auto-deploys on every GitHub push
- Get your URL from the Railway dashboard

---

### Option C: Vercel

**1. Go to https://vercel.com**
- Import project from GitHub

**2. Configure**
- Root Directory: `backend`
- Build Command: `npm install`
- Output Directory: `.`
- Start command: `node server.js`

**3. Deploy**
- Vercel auto-deploys
- Copy the API URL

---

## Step 3: Deploy Frontend

### Option A: Vercel (Easiest)

**1. Go to https://vercel.com/dashboard**

**2. Import Project**
- Click **Add New** → **Project**
- Select `srm-fullstack-challenge` repo

**3. Configure**
- Framework: **Vite**
- Root Directory: `frontend`
- Build Command: `npm run build` (auto-detected)
- Output Directory: `dist` (auto-detected)

**4. Environment Variables**
Add before deployment:
```
VITE_API_URL=https://YOUR_BACKEND_URL
```
(Replace with actual backend URL from Step 2)

**5. Deploy**
- Click **Deploy**
- Wait 1-2 minutes
- Get your frontend URL (e.g., `https://srm-fullstack.vercel.app`)

---

### Option B: Netlify

**1. Go to https://netlify.com**
- Sign in with GitHub

**2. New Site**
- Click **Add new site** → **Import an existing project**
- Select repo: `srm-fullstack-challenge`

**3. Configure**
- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`

**4. Environment Variables**
- Add `VITE_API_URL` = (your backend URL)

**5. Deploy**
- Netlify auto-deploys
- Copy your site URL

---

## Step 4: Update Frontend Environment

After backend is deployed, update frontend with API URL:

**File: `frontend/.env`**
```
VITE_API_URL=https://your-backend-url.com
```

Then redeploy frontend.

---

## Step 5: Enable CORS on Backend

Your backend already has CORS enabled:

```javascript
const cors = require('cors');
app.use(cors());
```

This allows requests from any origin. For production, you can restrict it:

```javascript
app.use(cors({
  origin: 'https://your-frontend-url.com'
}));
```

---

## Step 6: Test Deployed API

### Test health check

```bash
curl -X GET https://your-backend-url/bfhl
```

**Expected:** `{"operation_code": 1}`

### Test POST request

```bash
curl -X POST https://your-backend-url/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D"]}'
```

**Expected:** Full JSON response with hierarchies, summary, etc.

---

## Step 7: Test Deployed Frontend

1. Open: `https://your-frontend-url`
2. Click **Load Example**
3. Click **⚡ Process Data**
4. Should display results without errors

---

## Deployment Checklist

- [ ] GitHub repo created and code pushed
- [ ] Backend deployed (Render/Railway/Vercel)
- [ ] Backend API responds to GET /bfhl
- [ ] Backend API responds to POST /bfhl
- [ ] Frontend deployed (Vercel/Netlify)
- [ ] Frontend connects to backend API
- [ ] CORS enabled on backend
- [ ] Environment variables set correctly
- [ ] No hardcoded URLs (use env vars)
- [ ] All tests pass locally before deploying

---

## Submission Form

You'll need to submit:

1. **API URL:** `https://your-backend-url/bfhl`
2. **Frontend URL:** `https://your-frontend-url`
3. **GitHub Repo:** `https://github.com/YOUR_USERNAME/srm-fullstack-challenge`

---

## Free Tier Limits

| Platform | Backend | Frontend | Limitations |
|----------|---------|----------|---|
| **Render** | Free | Free | Spins down after 15 min inactivity |
| **Railway** | ~$5/month | Free | Limited hours/month |
| **Vercel** | Free | Free | Perfect for Next.js/Vite |
| **Netlify** | N/A | Free | Great for static sites |

---

## Troubleshooting

### Backend not responding

1. Check logs on platform dashboard
2. Verify `node backend/server.js` runs locally
3. Check port is 3000 (or set PORT env var)

### Frontend can't reach backend

1. Check `VITE_API_URL` in frontend/.env
2. Verify backend URL in browser DevTools (Network tab)
3. Check CORS is enabled on backend

### Build fails

1. Push to GitHub again (triggers redeploy)
2. Check build logs on platform
3. Verify package.json scripts are correct

---

## Quick Deploy Commands

**After updating code locally:**

```bash
# 1. Commit and push
git add .
git commit -m "Update code"
git push

# 2. Platform auto-deploys from GitHub
# 3. Monitor deploy status on platform dashboard
```

---

## Next Steps

1. **Push to GitHub** (Step 1)
2. **Deploy backend** (Step 2 - choose one platform)
3. **Deploy frontend** (Step 3 - choose one platform)
4. **Test** (Step 6)
5. **Submit URLs** to evaluation form

**Estimated time:** 15-30 minutes total

Good luck! 🚀
