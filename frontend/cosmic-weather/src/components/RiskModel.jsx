// src/components/RiskModel.jsx
import React, { useState } from 'react'
import {
  Box, Grid, Card, CardContent, Typography,
  Button, Chip, Stack, LinearProgress, Alert, Divider, Paper
} from '@mui/material'

function Stat({ label, value, secondary }) {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 4, // More generous padding
        borderRadius: 3,
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 140, // Taller for better proportions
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

function usd(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return Number(n).toLocaleString(
    undefined,
    { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }
  )
}

export default function RiskModel() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const run = async () => {
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const r = await fetch('http://localhost:3001/api/risk-from-realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      })
      const data = await r.json()
      if (!r.ok || !data.success) throw new Error(data.error || 'Risk call failed')
      const riskPayload = data.risk?.success ? data.risk : data
      setResult(riskPayload)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const headerChips = result ? (
    <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
      <Chip 
        label={`Peak Kp: ${result.input?.highest_kp ?? '—'}`} 
        color="primary"
        variant="filled"
        sx={{ 
          fontWeight: 600,
          fontSize: '0.875rem',
          height: 36,
          px: 2
        }}
      />
      {result.input?.kp_uncertainty !== undefined && (
        <Chip 
          label={`Uncertainty: ${result.input.kp_uncertainty}`} 
          variant="outlined"
          color="secondary"
          sx={{ 
            fontWeight: 600,
            fontSize: '0.875rem',
            height: 36,
            px: 2
          }}
        />
      )}
    </Stack>
  ) : null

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
        Risk Model Analysis
      </Typography>

      {/* Action card */}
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
                onClick={run} 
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
                {loading ? 'Computing...' : 'Compute Risk (Realtime Peak)'}
              </Button>
            </Grid>
            <Grid item xs={12} md={7}>
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                Real-time Risk Assessment
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Calculates comprehensive risk estimates based on current space weather conditions and historical data patterns
              </Typography>
            </Grid>
          </Grid>
          {loading && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
                Processing risk calculations...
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

      {result && (
        <Stack spacing={5}>
          {/* Point Estimates */}
          <Card 
            elevation={2}
            sx={{ 
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ p: { xs: 4, md: 5 } }}>
              {headerChips}
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 3,
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Point Estimates
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              <Grid container spacing={4}>
                <Grid item xs={12} lg={4}>
                  <Stat
                    label="Anomaly Probability"
                    value={(result.point_estimates?.anomaly_probability ?? 0).toFixed(4)}
                    secondary="Probability of anomaly occurrence within the forecast horizon"
                  />
                </Grid>
                <Grid item xs={12} lg={4}>
                  <Stat
                    label="Expected Downtime"
                    value={`${(result.point_estimates?.expected_downtime_hours ?? 0).toFixed(2)} hours`}
                    secondary="Mean expected downtime duration if an anomaly occurs"
                  />
                </Grid>
                <Grid item xs={12} lg={4}>
                  <Stat
                    label="Expected Loss"
                    value={usd(result.point_estimates?.expected_loss_usd)}
                    secondary="Expected financial impact combining probability and downtime costs"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Monte Carlo */}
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
                Monte Carlo Simulation Results
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Mean Loss" 
                    value={usd(result.monte_carlo?.mean_loss)}
                    secondary="Average loss across all simulations"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Median Loss" 
                    value={usd(result.monte_carlo?.median_loss)}
                    secondary="Middle value of loss distribution"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="10th Percentile" 
                    value={usd(result.monte_carlo?.loss_10th_pct)}
                    secondary="10% of outcomes below this value"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="90th Percentile" 
                    value={usd(result.monte_carlo?.loss_90th_pct)}
                    secondary="90% of outcomes below this value"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Standard Deviation" 
                    value={usd(result.monte_carlo?.std_loss)}
                    secondary="Measure of loss variability"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Model Parameters */}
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
                Model Parameters
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Beta0" 
                    value={result.params?.beta0?.toFixed(4) ?? '—'}
                    secondary="Baseline coefficient"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Beta1" 
                    value={result.params?.beta1?.toFixed(4) ?? '—'}
                    secondary="Kp index coefficient"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Mu0" 
                    value={result.params?.mu0?.toFixed(2) ?? '—'}
                    secondary="Base downtime parameter"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Alpha" 
                    value={result.params?.alpha?.toFixed(4) ?? '—'}
                    secondary="Distribution shape parameter"
                  />
                </Grid>
                <Grid item xs={12} sm={6} xl={2.4}>
                  <Stat 
                    label="Cost per Hour" 
                    value={usd(result.params?.cost_per_hour)}
                    secondary="Operational cost rate"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Box>
  )
}