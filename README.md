# AI Meeting Summarizer  
    - From raw transcripts to polished summaries — one app, zero hassle

A simple full-stack web app to turn meeting transcripts into clear AI summaries.  
Upload or paste text → add your own instruction → get a summary → edit → share via email.  

## 🔧 Tech
- **Backend**: Node.js + Express (API, AI calls, email)  
- **Frontend**: React + Vite (UI)  
- **Extras**: Groq (LLM), Multer (file upload), Nodemailer (email)  

## 🚀 How it Works
1. Upload or paste a transcript  
2. Add a custom instruction (e.g. *“Summarize in 5 bullet points”*)  
3. Click **Generate Summary** → AI creates a summary  
4. Edit if needed  
5. Enter email addresses → Send directly  

## 🌟 Features
- Works with or without Groq API key (fallback summarizer included)  
- Supports `.txt` file upload or raw text input  
- Share summaries via email  
- Clean, lightweight, easy to deploy  

## ⚡ Quick Start
```bash
# server
cd server && npm i && npm run dev

# client
cd client && npm i && npm run dev
