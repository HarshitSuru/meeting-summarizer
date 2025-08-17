import React, { useState } from 'react'
import './style.css'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

export default function App() {
  const [transcriptText, setTranscriptText] = useState('');
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState('Summarize in bullet points for executives.');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [emails, setEmails] = useState('');
  const [popupMessage, setPopupMessage] = useState('');

  const onFileChange = (e) => {
    setFile(e.target.files?.[0] || null);
  };

  const handleSummarize = async () => {
    setLoading(true);
    try {
      const form = new FormData();
      if (file) form.append('file', file);
      if (transcriptText) form.append('transcriptText', transcriptText);
      form.append('prompt', prompt);

      const resp = await fetch(API_BASE + '/api/summarize', {
        method: 'POST',
        body: form
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed');
      setSummary(data.summary);
    } catch (e) {
      showPopup(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    setLoading(true);
    try {
      const recipients = emails.split(',').map(s => s.trim()).filter(Boolean);
      const resp = await fetch(API_BASE + '/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary, recipients })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed');
      showPopup('✅ Email sent successfully!');
    } catch (e) {
      showPopup(e.message);
    } finally {
      setLoading(false);
    }
  };

  const showPopup = (msg) => {
    setPopupMessage(msg);
    setTimeout(() => setPopupMessage(''), 3000);
  };

  const examplePrompts = [
    'Summarize in bullet points for executives',
    'Highlight only action items with owners and deadlines',
    'Create a concise TL;DR and key risks',
    'Write customer-facing release notes from this call',
  ];

  return (
    <div className="container">
      {popupMessage && <div className="popup">{popupMessage}</div>}

      <div className="card">
        <h1>AI Meeting Summarizer</h1>
        <p className="muted">Upload a transcript or paste text, add a custom instruction, then generate a structured summary. Edit and share by email.</p>

        <label>Transcript File (.txt)</label>
        <input type="file" accept=".txt,text/plain" onChange={onFileChange} className="file" />

        <label>Or Paste Transcript</label>
        <textarea placeholder="Paste your meeting transcript here..." value={transcriptText} onChange={e => setTranscriptText(e.target.value)} />

        <label>Custom Instruction</label>
        <input type="text" value={prompt} onChange={e => setPrompt(e.target.value)} />

        {/* Centered Generate Summary */}
        <div className="actions center">
          <button className="btn secondary" onClick={handleSummarize} disabled={loading}>
            {loading ? 'Working…' : 'Generate Summary'}
          </button>
        </div>

        {/* Quick presets below button */}
        <div className="quick-presets">
          <span className="muted">Quick presets:</span>
          {examplePrompts.map((p, i) => (
            <span key={i} className="tag">
              {p}
              <button style={{
                backgroundColor
                  : 'transparent', border: 'none', color: '#838383ff', cursor: 'pointer'
              }} onClick={() => setPrompt(p)} title="Use this">Use</button>
            </span>
          ))}
        </div>

        <label>Generated Summary (editable)</label>
        <textarea value={summary} onChange={e => setSummary(e.target.value)} placeholder="Your summary will appear here…" />

        <label>Share via Email (comma-separated)</label>
        <input type="text" value={emails} onChange={e => setEmails(e.target.value)} placeholder="alice@example.com, bob@company.com" />

        <div className="actions">
          <button className="btn secondary" onClick={handleShare} disabled={loading || !summary || !emails}>
            Send Summary
          </button>
        </div>
      </div>

      <div className="footer">
        Built with a minimal, clean UI. Works with Groq (or a local fallback if no API key).
      </div>
    </div>
  );
}
