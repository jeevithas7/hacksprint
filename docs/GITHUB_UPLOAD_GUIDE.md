# Step-by-Step GitHub Upload Guide

Follow these exact commands from the project root folder (`hacksprint/`):

## 1. Initialize Git & Verify Ignored Files
Make sure `.venv/` and `.env` are ignored by `.gitignore`:
```bash
git init
git status
```

## 2. Stage & Commit All Project Files
```bash
git add .
git commit -m "feat: initial AI-Based Flood Intelligence & Early Emergency Response System"
```

## 3. Create a New Repository on GitHub
1. Go to [https://github.com/new](https://github.com/new).
2. Name the repository (e.g. `floodguard-ai-response-system`).
3. Leave "Add a README file" **unchecked** (the project already includes `README.md`).
4. Click **Create repository**.

## 4. Push to GitHub
Replace `<YOUR_USERNAME>` and `<REPO_NAME>` with your GitHub details:
```bash
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
git push -u origin main
```

## 5. Verify Never Exposing Secrets
- Never commit `.env` (it is listed in `.gitignore`).
- Only commit `.env.example` with placeholder values.
