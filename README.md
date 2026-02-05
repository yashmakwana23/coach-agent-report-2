# Match Coach Report - Demo

A static demo of the Match Coach gameplay analysis report with AI-generated coaching insights.

## 🎮 What's This?

This is a standalone, static version of the Match Coach report viewer. It analyzes gameplay sessions and provides:

- **AI Coaching** - Real-time gameplay analysis with good plays, mistakes, and tips
- **Multiple Themes** - Switch between 4 different presentation styles:
  - **Story** - Scrollytelling narrative flow
  - **Split** - Side-by-side comparison layout
  - **Visual** - Infographic-style presentation (Default)
  - **Editorial** - Magazine-style layout
- **Audio Narration** - AI-generated voice coaching for each clip
- **Interactive Clips** - Click timestamps to watch video clips with narration

## 📂 Demo Session

**Game:** Brawl Stars
**Session:** session_20260205_152317
**Duration:** 24 seconds
**Result:** Loss - 6th Place
**Grade:** C

## 🚀 Quick Start

### Option 1: Local Preview

Simply open `index.html` in your browser:

```bash
# Navigate to the folder
cd match-coach-demo

# Open in default browser (Windows)
start index.html

# Or use Python's built-in server
python -m http.server 8080
# Then open http://localhost:8080
```

### Option 2: Deploy to GitHub Pages

1. **Create a new GitHub repository:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Match Coach demo"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/match-coach-demo.git
   git push -u origin main
   ```

2. **Enable GitHub Pages:**
   - Go to your repository settings
   - Navigate to Pages section
   - Source: Deploy from branch `main` / `root`
   - Save

3. **Access your live demo:**
   - URL: `https://YOUR_USERNAME.github.io/match-coach-demo/`
   - Demo will be live in 1-2 minutes

## 📁 Folder Structure

```
match-coach-demo/
├── index.html                          # Main entry point
├── css/                                # Stylesheets
│   ├── base.css                        # Base styles
│   ├── scrollytelling.css              # Story theme
│   ├── split-screen.css                # Split theme
│   ├── infographic.css                 # Visual theme
│   └── editorial.css                   # Editorial theme
├── js/                                 # JavaScript
│   ├── app.js                          # Main controller
│   ├── scrollytelling.js               # Story renderer
│   ├── split-screen.js                 # Split renderer
│   ├── infographic.js                  # Visual renderer
│   └── editorial.js                    # Editorial renderer
└── sessions/                           # Session data
    └── session_20260205_152317/
        ├── report.json                 # Analysis data
        ├── audio/                      # AI narration files
        │   ├── clip_001_full.mp3
        │   ├── clip_002_goodplay.mp3
        │   ├── clip_002_full.mp3
        │   ├── clip_003_goodplay.mp3
        │   ├── clip_003_mistake.mp3
        │   ├── clip_003_full.mp3
        │   ├── final_goodplay_001.mp3
        │   ├── final_goodplay_002.mp3
        │   ├── final_mistake_001.mp3
        │   └── final_mistake_002.mp3
        └── clips/                      # Video clips
            └── compressed/
                ├── clip_001.mp4
                ├── clip_002.mp4
                └── clip_003.mp4
```

## 🎨 Features

### Theme Switcher
Use the bottom navigation bar to switch between presentation styles:
- **Story** - Narrative scrolling experience
- **Split** - Side-by-side layout with video on left, analysis on right
- **Visual** - Colorful infographic with charts and stats
- **Editorial** - Clean, magazine-style layout

### Audio Narration
Each clip has AI-generated coaching narration:
- **Good Plays** - What you did well
- **Mistakes** - What to improve
- **Tips** - Actionable advice

Click the audio button in the video player to toggle narration.

### Interactive Timeline
Click any timestamp (e.g., "0:21-0:22") to:
- Jump to that clip in the video player
- Hear context-aware coaching narration
- See what was happening at that moment

## 🔧 Customization

### Change Default Theme

Edit `index.html` line 17:
```html
<body data-theme="infographic">  <!-- Change this -->
```

Options: `scrollytelling`, `split-screen`, `infographic`, `editorial`

### Add Your Own Session

1. Place your session folder in `sessions/`
2. Update `index.html` line 12:
   ```javascript
   window.SESSION_ID = "your_session_id";
   ```

## 🌐 Hosting Options

### GitHub Pages (Recommended)
- **Free** ✅
- **Fast** ✅
- **No server needed** ✅
- **Custom domain support** ✅

### Other Options
- **Netlify** - Drag & drop deployment
- **Vercel** - Git-based deployment
- **Cloudflare Pages** - Fast global CDN

All of these work out-of-the-box with this static demo.

## 📝 Technical Details

**Built With:**
- Vanilla JavaScript (no frameworks)
- Google Fonts (Poppins, Inter, Space Grotesk, Instrument Serif)
- Edge TTS for audio generation
- FFmpeg for video processing

**Browser Support:**
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile: ✅ Responsive design

## 🔗 Related Projects

This demo is extracted from the full **Match Coach** system:
- **video-capture**: Records gameplay from BlueStacks
- **video-processor**: FastAPI server with Gemini AI analysis

## 📄 License

This is a demo project. Session data and analysis are generated by AI for educational purposes.

---

**🎮 Happy Coaching!**
