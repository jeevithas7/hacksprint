# Deployment Guide (GitHub Pages + Render)

## Part 1: Deploy Backend on Render (Free Tier)

1. Push your repository to GitHub (see `docs/GITHUB_UPLOAD_GUIDE.md`).
2. Sign in to [Render](https://render.com) with your GitHub account.
3. Click **New +** → **Blueprint** (or **Web Service**).
4. Select your repository. Because `render.yaml` is included in the root folder, Render auto-detects:
   - **Build Command:**
     ```bash
     pip install -r requirements.txt && python dataset/generate_dataset.py && python ml_model/train_model.py && python database/init_db.py
     ```
   - **Start Command:**
     ```bash
     uvicorn backend.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Health Check Path:** `/api/health`
5. Once deployed, copy your Render service URL, e.g.:
   `https://floodguard-ai-api.onrender.com`
6. Verify it by visiting `https://<your-render-url>/docs` (interactive Swagger UI) and `https://<your-render-url>/api/health`.

> **Tip:** In Render Environment Variables, set `ALLOWED_ORIGINS` to your GitHub Pages origin (e.g. `https://<username>.github.io`) for tightened CORS in production.

---

## Part 2: Deploy Frontend on GitHub Pages

1. Open `frontend/js/config.js` and update `DEFAULT_RENDER_API_URL` to your live Render URL:
   ```js
   const DEFAULT_RENDER_API_URL = "https://your-render-service-name.onrender.com";
   ```
2. Commit and push the change to GitHub.
3. In your GitHub repository, go to **Settings** → **Pages**.
4. Under **Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` and folder `/frontend` (or move `frontend/*` or use a GitHub Actions static workflow pointing at `frontend/`).
   - *Note:* If your GitHub repository only lists `/ (root)` and `/docs` under branch folders, use **GitHub Actions** → **Static HTML** and set `path: ./frontend` in `.github/workflows/pages.yml`, OR open `frontend/index.html` via GitHub Actions Pages deploy.
5. Visit your published URL: `https://<your-username>.github.io/<repo-name>/`.

## Part 3: Built-In Demo Mode Fallback
Render Free Tier web services sleep after 15 minutes of inactivity and take ~30–50 seconds to wake up.
If the backend is sleeping or unreachable, **FloodGuard AI automatically activates Demo Mode**:
- Every dashboard KPI, chart, interactive map, prediction simulator, priority ranking, alert action, and printable PDF report continues working client-side.
- Users can also click **Backend API Settings** in the sidebar footer to switch URLs or toggle Demo Mode at any time.
