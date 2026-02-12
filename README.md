# TogetherStream ❤️

A premium "Watch Together" app for couples.

## Features
- **Synchronized Video**: YouTube & Local files.
- **Real-time Chat**: Text messages & Emoji reactions.
- **Romantic UI**: Dark mode, glassmorphism, floating hearts.

## Why Netlify Won't Work
Netlify is for **static websites** (HTML/CSS), but this app needs a **server** (Node.js) for the live chat and video sync to work. You need a host that supports Node.js.

## How to Deploy (Online)

### Option 1: Render.com (Recommended)
1. Push this code to **GitHub**.
2. Go to [Render.com](https://render.com) and sign up.
3. Click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. Render will detect the `node` environment.
6. Click **Create Web Service**. 
7. Once deployed, you'll get a URL like `https://togetherstream.onrender.com`.

### Option 2: Glitch.com (Easiest for beginners)
1. Go to [Glitch.com](https://glitch.com).
2. Click **New Project** -> **Import from GitHub** (or manually create files).
3. Copy the contents of `server.js`, `package.json`, and the `static` folder.
4. Glitch will automatically run the server.

## How to Run Locally (Windows)
1. Double-click `run.bat` in this folder.
2. The app will open in your browser automatically.
