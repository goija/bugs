// api/save-md.js — Plaats dit bestand in de map /api/ van je Vercel-project
// Vereist: package.json met "type": "module" en "@vercel/blob", plus een gekoppelde Vercel Blob Store.
import { put } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { files } = body;
    if (!Array.isArray(files) || !files.length) {
      return res.status(400).json({ error: 'Geen .md-bestanden ontvangen.' });
    }
    const saved = [];
    for (const file of files) {
      const safeName = String(file.name || 'document.md').replace(/[^a-zA-Z0-9._-]/g, '_');
      const blob = await put(`md-archief/${safeName}`, String(file.content || ''), {
        access: 'public',
        contentType: 'text/markdown; charset=utf-8',
        addRandomSuffix: false,
        allowOverwrite: true
      });
      saved.push({ name: safeName, url: blob.url });
    }
    return res.status(200).json({ ok: true, count: saved.length, saved });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}