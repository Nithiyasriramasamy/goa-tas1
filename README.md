# HH Goa 2026 — Frame / Builder ID Card Generator

A fast, client-side, responsive social graphic generator built for the **HH Goa 2026** builder community. 

This generator allows participants to instantly turn their photo into an official-looking HH Goa 2026 Builder ID card (Solo ID) or combine multiple teammates (up to 3) into a single, cohesive Team Frame.

---

## 🚀 Key Features

* **Solo Builder ID Cards & Team Frames**: Create standard 4:5 vertical portrait cards ($1080 \times 1350$ px) designed for social sharing (X, LinkedIn, Instagram).
* **Smart Builder Class Matching**: Automatically classifies roles into hacker titles (e.g. `Frontend` $\rightarrow$ `PIXEL BUILDER`, `AI/ML` $\rightarrow$ `MACHINE MIND`) while allowing manual overrides.
* **On-the-fly HEIC & HEIF Support**: Client-side conversions using `heic2any` to handle direct phone camera uploads without requiring manual conversion.
* **Smart Crop and Resize**: Vectorized canvas engine automatically implements a crop-cover strategy so photos are centered and never distorted, and downscales massive uploads to prevent mobile browser crashes.
* **One-Click Download & X Share**: Direct file downloads as real PNG files (`HH-Goa-2026-[Name].png`) with fallback support to Web Share API and Twitter/X pre-filled tweet intents.
* **Goan-Hacker Identity**: Uses Deep Goan Green (`#062C20`), Warm Cream, Hot Pink, and Yellow accents combined with vector palm tree silhouettes, tropical sunset waves, coordinates, and stamp-like border structures.
* **Privacy First**: Processing runs 100% in browser memory. No photos are ever uploaded to a server or external database.

---

## 🛠️ Tech Stack

* **Core**: React, TypeScript, Vite
* **Styling**: Tailwind CSS
* **Media Handling**: HTML5 Canvas, `heic2any`
* **Icons**: `lucide-react`

---

## 💻 Local Setup & Development

Follow these steps to run the application locally:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
Verify that the project builds cleanly:
```bash
npm run build
```

---

## ☁️ Vercel Deployment

This project is a static React application with no backend dependencies, making it perfectly optimized for Vercel.

### Option A: Vercel CLI (Recommended for fast deploy)
1. Install Vercel globally: `npm install -g vercel`
2. Run `vercel` in the project root folder.
3. Follow the CLI prompts to deploy.
4. To deploy to production: `vercel --prod`

### Option B: Git Integration (Recommended for automatic updates)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to the [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New Project**.
3. Import this repository.
4. Vercel will automatically detect the **Vite** configuration. Use default settings:
   * **Build Command**: `npm run build` or `vite build`
   * **Output Directory**: `dist`
5. Click **Deploy**.
