import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, Button, Divider, LinearProgress, Alert, Chip, Stack, Paper
} from '@mui/material'

function Stat({ label, value, secondary }) {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 4,
        borderRadius: 3,
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 140,
        border: '1px solid',
        borderColor: 'grey.200',
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          boxShadow: 4,
          transform: 'translateY(-2px)',
          borderColor: 'primary.main'
        }
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography 
          variant="overline" 
          sx={{ 
            fontWeight: 700,
            fontSize: '0.75rem',
            color: 'text.secondary',
            letterSpacing: 1,
            lineHeight: 1.2,
            display: 'block',
            mb: 2
          }}
        >
          {label}
        </Typography>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700,
            color: 'text.primary',
            lineHeight: 1.1,
            mb: 1
          }}
        >
          {value}
        </Typography>
      </Box>
      {secondary && (
        <Typography 
          variant="body2" 
          sx={{ 
            color: 'text.secondary',
            lineHeight: 1.4,
            fontSize: '0.875rem',
            mt: 2,
            fontStyle: 'italic'
          }}
        >
          {secondary}
        </Typography>
      )}
    </Paper>
  )
}

function usd(n, maxFrac = 0) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return Number(n).toLocaleString(undefined, { 
    style: 'currency', 
    currency: 'USD', 
    maximumFractionDigits: maxFrac 
  })
}

export default function Confidence() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const runRealtime = async () => {
    setLoading(true); setError(''); setData(null)
    try {
      const r = await fetch('http://localhost:3001/api/confidence-from-realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      })
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Confidence call failed')
      setData(json)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const lp = data?.suggested_premium
  const ls = data?.loss_stats
  const params = data?.params
  const kpi = data?.kp_inputs

  return (
    <Box sx={{ p: { xs: 3, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
      <Typography 
        variant="h3" 
        sx={{ 
          mb: 4, 
          fontWeight: 700,
          color: 'text.primary',
          textAlign: 'center'
        }}
      >
        Insurance Pricing Analysis
      </Typography>

      {/* Action Card */}
      <Card 
        elevation={3}
        sx={{ 
          mb: 5, 
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'grey.200',
          overflow: 'visible'
        }}
      >
        <CardContent sx={{ p: { xs: 4, md: 5 } }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={5}>
              <Button 
                fullWidth 
                variant="contained" 
                onClick={runRealtime} 
                disabled={loading}
                size="large"
                sx={{ 
                  py: 2,
                  px: 4,
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  borderRadius: 3,
                  textTransform: 'none',
                  boxShadow: 3,
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease-in-out'
                }}
              >
                {loading ? 'Calculating Premium...' : 'Price from Realtime Peak'}
              </Button>
            </Grid>
            <Grid item xs={12} md={7}>
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                Real-time Premium Calculation
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Generates insurance premium recommendations based on current space weather conditions and confidence intervals
              </Typography>
            </Grid>
          </Grid>
          {loading && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                Processing insurance calculations...
              </Typography>
              <LinearProgress sx={{ borderRadius: 2, height: 6 }} />
            </Box>
          )}
          {error && (
            <Box sx={{ mt: 4 }}>
              <Alert 
                severity="error" 
                sx={{ 
                  borderRadius: 3,
                  fontSize: '1rem',
                  '& .MuiAlert-message': { width: '100%' }
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                  Error Processing Request
                </Typography>
                {error}
              </Alert>
            </Box>
          )}
        </CardContent>
      </Card>

      {data && (
        <Stack spacing={5}>
          {/* Summary with CI chips */}
          <Card 
            elevation={2}
            sx={{ 
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ p: { xs: 4, md: 5 } }}>
              <Stack 
                direction="row" 
                spacing={2} 
                sx={{ 
                  mb: 4, 
                  flexWrap: 'wrap',
                  '& > *': { mb: 1 }
                }}
              >
                <Chip 
                  label={`Peak Kp: ${data.peak_kp ?? kpi?.kp_mean ?? '—'}`} 
                  color="primary"
                  variant="filled"
                  sx={{ fontWeight: 600, height: 36 }}
                />
                <Chip 
                  label={`σ(Kp): ${kpi?.kp_std ?? '—'}`} 
                  variant="outlined"
                  color="secondary"
                  sx={{ fontWeight: 600, height: 36 }}
                />
                <Chip 
                  label={`Confidence: ${(kpi?.confidence ?? 0.9) * 100}%`} 
                  variant="outlined"
                  color="info"
                  sx={{ fontWeight: 600, height: 36 }}
                />
              </Stack>

              <Stack spacing={2} sx={{ mb: 4 }}>
                <Chip 
                  label={`Loss 90% CI: ${usd(ls?.ci_lower)} – ${usd(ls?.ci_upper)}`} 
                  variant="outlined"
                  color="warning"
                  sx={{ 
                    fontWeight: 600, 
                    height: 36,
                    fontSize: '0.9rem',
                    alignSelf: 'flex-start'
                  }}
                />
                <Chip 
                  label={`Premium 90% CI: ${usd(lp?.premium_ci_lower)} – ${usd(lp?.premium_ci_upper)}`} 
                  variant="outlined"
                  color="success"
                  sx={{ 
                    fontWeight: 600, 
                    height: 36,
                    fontSize: '0.9rem',
                    alignSelf: 'flex-start'
                  }}
                />
              </Stack>

              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 3,
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Premium Calculation
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              
              <Box sx={{ mb: 4, p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'grey.700' }}>
                <Typography variant="body1" sx={{ lineHeight: 1.6, color: 'white', fontWeight: 500 }}>
                  Insurance premium is computed by applying a loading factor to the expected loss estimated via Monte Carlo simulation over Kp uncertainty: 
                  <strong> Premium ≈ Loading Factor × Expected Loss</strong>
                </Typography>
                <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.900', borderRadius: 1, border: '1px solid', borderColor: 'primary.500' }}>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.100' }}>
                    Mean-based Premium: {usd(lp?.premium_mean)} | Median-based Premium: {usd(lp?.premium_median)}
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={4}>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Loading Factor" 
                    value={`${lp?.loading_factor ?? '—'}`} 
                    secondary="Risk multiplier applied to expected loss" 
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Expected Loss (Mean)" 
                    value={usd(ls?.mean)} 
                    secondary="Base expectation from Monte Carlo simulation" 
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Premium (Mean)" 
                    value={usd(lp?.premium_mean)}
                    secondary="Premium based on mean loss estimate"
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Premium (Median)" 
                    value={usd(lp?.premium_median)}
                    secondary="Premium based on median loss estimate"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Loss Statistics */}
          <Card 
            elevation={2}
            sx={{ 
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ p: { xs: 4, md: 5 } }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 3,
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Loss Distribution Statistics
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Mean Loss" 
                    value={usd(ls?.mean)} 
                    secondary="Average loss across all scenarios"
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="Median Loss" 
                    value={usd(ls?.median)}
                    secondary="Middle value of loss distribution"
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="90% CI Lower" 
                    value={usd(ls?.ci_lower)}
                    secondary="Lower bound of confidence interval"
                  />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                  <Stat 
                    label="90% CI Upper" 
                    value={usd(ls?.ci_upper)}
                    secondary="Upper bound of confidence interval"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Model Assumptions */}
          <Card 
            elevation={2}
            sx={{ 
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ p: { xs: 4, md: 5 } }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 3,
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Model Assumptions & Parameters
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              <Stack spacing={3}>
                <Paper sx={{ p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'grey.700' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, color: 'white' }}>
                    1. Kp Index Distribution
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.300', fontWeight: 500 }}>
                    Kp follows a normal uncertainty around the realtime peak with σ = {kpi?.kp_std ?? 'default'}, clipped to [0, 9].
                  </Typography>
                </Paper>
                
                <Paper sx={{ p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'grey.700' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, color: 'white' }}>
                    2. Anomaly Probability Model
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.300', fontWeight: 500 }}>
                    Uses a logistic function with β₀={params?.beta0 ?? 'default'} and β₁={params?.beta1 ?? 'default'}.
                  </Typography>
                </Paper>
                
                <Paper sx={{ p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'grey.700' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, color: 'white' }}>
                    3. Downtime Model
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.300', fontWeight: 500 }}>
                    Expected downtime is linear in Kp with μ₀={params?.mu0 ?? 'default'} and α={params?.alpha ?? 'default'} hours.
                  </Typography>
                </Paper>
                
                <Paper sx={{ p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'grey.700' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, color: 'white' }}>
                    4. Cost Structure
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.300', fontWeight: 500 }}>
                    Operational cost is {usd(params?.cost_per_hour, 0)} per hour. Total losses = P(anomaly) × downtime × cost/hour.
                  </Typography>
                </Paper>
                
                <Paper sx={{ p: 3, bgcolor: 'grey.900', borderRadius: 2, border: '1px solid', borderColor: 'primary.500' }}>
                  <Typography variant="body1" sx={{ fontWeight: 600, mb: 1, color: 'primary.300' }}>
                    5. Premium Calculation
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'grey.300', fontWeight: 500 }}>
                    Suggested premium = Loading Factor × Expected Loss. Current loading factor is {lp?.loading_factor ?? 'default'}.
                  </Typography>
                </Paper>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Box>
  )
}