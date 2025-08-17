import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { summarizeWithAI, localFallbackSummarize } from './services/ai.js';
import { sendSummaryEmail } from './services/email.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'https://meeting-summarizer-3.onrender.com';
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

// Multer setup for simple text file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Summarize endpoint: accepts { transcriptText, prompt } or a text/plain file as 'file'
app.post('/api/summarize', upload.single('file'), async (req, res) => {
  try {
    let transcriptText = req.body.transcriptText || '';
    const prompt = req.body.prompt || 'Summarize key points and action items.';

    if (req.file && req.file.buffer) {
      // Assume text/plain file
      transcriptText = req.file.buffer.toString('utf-8');
    }

    if (!transcriptText || transcriptText.trim().length < 5) {
      return res.status(400).json({ error: 'Transcript is empty or too short.' });
    }

    // Try AI first, else fallback
    let summary;
    try {
      summary = await summarizeWithAI(transcriptText, prompt);
    } catch (err) {
      console.warn('AI summarization failed, using local fallback:', err.message);
      summary = localFallbackSummarize(transcriptText, prompt);
    }

    res.json({ summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to summarize.' });
  }
});

// Share via email
app.post('/api/share', async (req, res) => {
  try {
    const { summary, recipients } = req.body;
    if (!summary || !recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: 'Summary and recipients are required.' });
    }
    const info = await sendSummaryEmail(summary, recipients);
    res.json({ ok: true, info });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send email.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});