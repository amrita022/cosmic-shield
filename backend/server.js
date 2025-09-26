// server/index.js
import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Configure where FastAPI runs
const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000';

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
    const data = await r.json();
    res.status(r.ok ? 200 : 500).json(data);
  } catch (e) {
    res.status(500).json({error: String(e)});
  }
});
// server/index.js

// server/index.js

// server/index.js
app.post('/api/risk-from-realtime', async (req, res) => {
  try {
    const body = {
      kp_uncertainty: req.body?.kp_uncertainty ?? 0.5,
      beta0: req.body?.beta0,
      beta1: req.body?.beta1,
      mu0: req.body?.mu0,
      alpha: req.body?.alpha,
      cost_per_hour: req.body?.cost_per_hour
    };
    const r = await fetch(`${FASTAPI_URL}/risk-from-realtime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    if (!r.ok) {
      console.error('FastAPI 422/err risk-from-realtime:', r.status, text);
      return res.status(r.status).send(text);
    }
    const data = JSON.parse(text);
    res.status(200).json(data);
  } catch (e) {
    console.error('Proxy error (risk-from-realtime):', e);
    res.status(500).json({ error: String(e) });
  }
});


app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Node proxy listening on :${PORT}`);
});
