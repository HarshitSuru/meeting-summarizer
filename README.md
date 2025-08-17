# AI Meeting Summarizer (Full-Stack)

A minimal, clean, fully-working full‑stack app to upload/paste meeting transcripts, enter a custom instruction/prompt, generate an AI summary (Groq), edit it, and share it via email.

**Tech**: Node.js + Express (server), Vite + React (client), Multer (file upload), Nodemailer (email), Groq (LLM).  
If no `GROQ_API_KEY` is provided, the server uses a simple local fallback summarizer so you can still test end‑to‑end.

---

## 1) Quick Start

### Prereqs
- Node.js 18+
- (Optional) A Groq API key
- (Optional) SMTP (e.g., Gmail App Password)

### Clone & Install
```bash
# From this folder:
cd server
npm i

cd ../client
npm i
```

### Configure

#### Server
```bash
cd server
cp .env.example .env
# edit .env
```
Key variables:
- `GROQ_API_KEY` – put your Groq key to enable AI summaries (otherwise fallback summarizer is used).
- `GROQ_MODEL` – default `llama-3.1-70b-versatile` (change as needed).
- `SMTP_*` and `FROM_EMAIL` – needed to send emails.
- `PORT` – defaults to 8080.
- `CLIENT_ORIGIN` – defaults to `http://localhost:5173`.

#### Client
```bash
cd client
cp .env.example .env
# edit .env if your server runs elsewhere
```

### Run
Open two terminals:

**Terminal A (server):**
```bash
cd server
npm run dev
```
Server at `http://localhost:8080`

**Terminal B (client):**
```bash
cd client
npm run dev
```
Client at `http://localhost:5173`

---

## 2) How to Use

1. Upload a `.txt` transcript **or** paste plain text into the textarea.
2. Enter a custom instruction (e.g., *"Summarize in bullet points for executives"*).
3. Click **Generate Summary**. The summary appears in an editable textarea.
4. Edit freely.
5. Enter comma‑separated recipient emails and click **Send Summary**.

---

## 3) API Endpoints

### `POST /api/summarize`
FormData fields:
- `file` *(optional)* – text/plain file
- `transcriptText` *(optional)* – raw text if no file
- `prompt` *(required)* – custom instruction

Response:
```json
{ "summary": "..." }
```

### `POST /api/share`
JSON body:
```json
{
  "summary": "<html/text content string>",
  "recipients": ["alice@example.com","bob@company.com"]
}
```
Sends the summary via SMTP.

---

## 4) Notes

- **File size**: limited to 2MB for simplicity.
- **CORS**: server allows `CLIENT_ORIGIN` from `.env` (defaults to `http://localhost:5173`).
- **Fallback summarizer**: basic heuristic (first sentences + lines with action patterns). Good enough for offline testing.
- **Security**: in production, add auth/rate limits, sanitize HTML, and validate inputs more strictly.

---

## 5) Optional Enhancements
- Add a database (MongoDB) to save past summaries and sharing history.
- Add roles/authentication for teams.
- Provide downloadable PDF/Word export.
- Add templates for summary formats (exec brief, MOM, risks, decisions).

Enjoy!