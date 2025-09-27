import React, { useEffect, useRef, useState } from 'react'
import { Box, Card, CardContent, Typography, LinearProgress, Alert, Stack, Chip } from '@mui/material'
import { alpha } from '@mui/material/styles'
import Chart from 'chart.js/auto'

function getKpColor(kp) {
  if (kp >= 7) return 'rgba(255, 0, 0, 0.8)'
  if (kp >= 6) return 'rgba(255, 140, 0, 0.8)'
  if (kp >= 5) return 'rgba(255, 255, 0, 0.8)'
  return 'rgba(0, 128, 0, 0.8)'
}

function KpChart({ title, data }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }
    const labels = data.map(d => new Date(d.timestamp).toLocaleString())
    const kpValues = data.map(d => d.kp_index)
    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: title,
          data: kpValues,
          backgroundColor: kpValues.map(getKpColor),
          borderColor: 'rgba(255,255,255,0.5)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          x: { ticks: { color: '#bbb' }, grid: { color: '#333' } },
          y: { min: 0, max: 9, ticks: { color: '#bbb' }, grid: { color: '#333' } }
        },
        plugins: { legend: { labels: { color: '#fff' } } }
      }
    })
    return () => { if (chartRef.current) chartRef.current.destroy() }
  }, [data, title])

  return (
    <Card sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #0f0f14 0%, #1a1a22 100%)' }}>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Typography variant="h6" sx={{ mb: 1.5 }}>{title}</Typography>
        <canvas ref={canvasRef} />
      </CardContent>
    </Card>
  )
}

export default function KpDashboard() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [daily, setDaily] = useState([])
  const [monthly, setMonthly] = useState([])
  const [yearly, setYearly] = useState([])
  const [summary, setSummary] = useState('Loading...')

  const fetchData = async () => {
    setLoading(true); setError('')
    try {
      const resp = await fetch('http://localhost:3001/api/kp-dashboard', { headers: { Accept: 'application/json' } })
      const ct = resp.headers.get('content-type') || ''
      if (!ct.includes('application/json')) {
        const text = await resp.text()
        throw new Error(`Expected JSON but got content-type="${ct}". First bytes: ${text.slice(0,120)}`)
      }
      const json = await resp.json()
      if (resp.status !== 200 || json.success === false) {
        throw new Error(json.error || `Bad status ${resp.status}`)
      }
      setDaily(Array.isArray(json.daily_data) ? json.daily_data : [])
      setMonthly(Array.isArray(json.monthly_data) ? json.monthly_data : [])
      setYearly(Array.isArray(json.yearly_data) ? json.yearly_data : [])
      setSummary(json.llm_summary || 'No summary available.')
    } catch (e) {
      console.error('kp-dashboard fetch error:', e)
      setError(String(e.message || e))
      setSummary('A critical error occurred while fetching data from the server.')
      setDaily([]); setMonthly([]); setYearly([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const latest = daily.length ? daily[daily.length - 1].kp_index : null
  const peak = daily.reduce((m, d) => Math.max(m, d.kp_index), 0)

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>KP Dashboard</Typography>

      {loading && <LinearProgress sx={{ mb: 2 }} />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card sx={{ mb: 3, borderRadius: 2, background: 'linear-gradient(135deg, #0f0f14 0%, #1a1a22 100%)' }}>
        <CardContent sx={{ p: { xs: 2, md: 3 } }}>
          <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
            <Chip label={`Latest Kp: ${latest ?? '—'}`} color="primary" />
            <Chip label={`Daily Peak: ${peak?.toFixed ? peak.toFixed(2) : peak}`} variant="outlined" />
          </Stack>
          <Typography
            variant="body1"
            sx={{
              p: 2, borderRadius: 1,
              background: theme => alpha('#06b6d4', 0.06),
              border: theme => `1px solid ${alpha('#06b6d4', 0.25)}`
            }}
          >
            {summary}
          </Typography>
        </CardContent>
      </Card>

      <Stack spacing={2}>
        <KpChart title="Daily Kp Index (Last 24 Hours)" data={daily} />
        <KpChart title="Monthly Kp Index (Daily Averages)" data={monthly} />
        <KpChart title="Yearly Kp Index (Monthly Averages)" data={yearly} />
      </Stack>
    </Box>
  )
}
