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

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Node proxy listening on :${PORT}`);
});
