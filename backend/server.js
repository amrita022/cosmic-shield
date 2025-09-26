// server/index.js
import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000';

// Realtime predict (existing)
app.post('/api/realtime', async (req, res) => {
  try {
    const body = {
      asset_value: req.body?.asset_value ?? 1000000,
      shielding_level: req.body?.shielding_level ?? 3,
      orbit_profile: (req.body?.orbit_profile ?? 'LEO').toUpperCase()
    };
    const r = await fetch(`${FASTAPI_URL}/predict`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(body)
    });
    const text = await r.text();
    if (!r.ok) { console.error('FastAPI realtime error:', r.status, text); return res.status(r.status).send(text); }
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    console.error('Proxy realtime error:', e);
    res.status(500).json({error: String(e)});
  }
});

// Risk from realtime (now can include confidence)
app.post('/api/risk-from-realtime', async (req, res) => {
  try {
    const include_confidence = req.query.include_confidence ?? '1';
    const body = {
      kp_uncertainty: req.body?.kp_uncertainty ?? 0.5,
      beta0: req.body?.beta0,
      beta1: req.body?.beta1,
      mu0: req.body?.mu0,
      alpha: req.body?.alpha,
      cost_per_hour: req.body?.cost_per_hour
    };
    const r = await fetch(`${FASTAPI_URL}/risk-from-realtime?include_confidence=${include_confidence}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    if (!r.ok) { console.error('FastAPI risk-from-realtime error:', r.status, text); return res.status(r.status).send(text); }
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    console.error('Proxy risk-from-realtime error:', e);
    res.status(500).json({ error: String(e) });
  }
});

// Confidence (manual)
app.post('/api/confidence', async (req, res) => {
  try {
    const r = await fetch(`${FASTAPI_URL}/confidence`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {})
    });
    const text = await r.text();
    if (!r.ok) { console.error('FastAPI confidence error:', r.status, text); return res.status(r.status).send(text); }
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    console.error('Proxy confidence error:', e);
    res.status(500).json({ error: String(e) });
  }
});

// Confidence from realtime
app.post('/api/confidence-from-realtime', async (req, res) => {
  try {
    const r = await fetch(`${FASTAPI_URL}/confidence-from-realtime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {})
    });
    const text = await r.text();
    if (!r.ok) { console.error('FastAPI confidence-from-realtime error:', r.status, text); return res.status(r.status).send(text); }
    res.status(200).json(JSON.parse(text));
  } catch (e) {
    console.error('Proxy confidence-from-realtime error:', e);
    res.status(500).json({ error: String(e) });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Node proxy listening on :${PORT}`));
