import React, { useState } from 'react'
import {
  Box, Grid, Card, CardContent, Typography, Button, Divider,
  LinearProgress, Alert, Chip, Stack, Paper, Slider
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

function usd(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return '—'
  return Number(n).toLocaleString(undefined, { 
    style: 'currency', 
    currency: 'USD', 
    maximumFractionDigits: 0 
  })
}

export default function RealtimePage() {
  const [inputs, setInputs] = useState({ orbit: 'LEO', shielding: 3, value: 1_000_000 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const runRealtime = async () => {
    setLoading(true); setError(''); setData(null)
    try {
      const body = {
        asset_value: Number(inputs.value || 0),
        shielding_level: Number(inputs.shielding || 1),
        orbit_profile: (inputs.orbit || 'LEO').toUpperCase()
      }
      const r = await fetch('http://localhost:3001/api/realtime', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify(body)
      })
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Realtime call failed')
      setData(json)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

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
        Real-Time Space Weather Forecast
      </Typography>

      <Grid container spacing={4} alignItems="stretch">
        {/* Left: Asset Configuration Panel */}
        <Grid item xs={12} md={6} lg={5}>
          <Card 
            elevation={3}
            sx={{ 
              borderRadius: 4, 
              height: '100%',
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ 
              p: { xs: 4, md: 5 }, 
              display: 'flex', 
              flexDirection: 'column', 
              height: '100%' 
            }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 4, 
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Asset Configuration
              </Typography>

              {/* Orbit Selection */}
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.primary', 
                    mb: 2,
                    fontWeight: 600
                  }}
                >
                  Orbital Profile
                </Typography>
                <Paper 
                  elevation={1}
                  sx={{ 
                    p: 2, 
                    bgcolor: 'grey.900', 
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'grey.700'
                  }}
                >
                  <select
                    style={{
                      width: '100%', 
                      padding: '16px', 
                      borderRadius: '12px', 
                      border: 'none',
                      background: '#424242', 
                      color: 'white', 
                      fontSize: '1.1rem', 
                      outline: 'none',
                      fontWeight: '500',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }}
                    value={inputs.orbit}
                    onChange={e => setInputs({ ...inputs, orbit: e.target.value })}
                  >
                    <option value="LEO" style={{ background: '#424242', color: 'white' }}>Low Earth Orbit (LEO)</option>
                    <option value="MEO" style={{ background: '#424242', color: 'white' }}>Medium Earth Orbit (MEO)</option>
                    <option value="GEO" style={{ background: '#424242', color: 'white' }}>Geostationary Orbit (GEO)</option>
                  </select>
                </Paper>
              </Box>

              {/* Shielding Level */}
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.primary', 
                    mb: 3,
                    fontWeight: 600
                  }}
                >
                  Radiation Shielding Level
                </Typography>
                <Paper 
                  elevation={1}
                  sx={{ 
                    p: 3, 
                    bgcolor: 'grey.900', 
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'grey.700'
                  }}
                >
                  <Box sx={{ px: 2 }}>
                    <Slider
                      value={inputs.shielding}
                      onChange={(e, value) => setInputs({ ...inputs, shielding: value })}
                      min={1}
                      max={10}
                      step={1}
                      marks={[
                        { value: 1, label: 'Low' },
                        { value: 5, label: 'Medium' },
                        { value: 10, label: 'High' }
                      ]}
                      valueLabelDisplay="on"
                      sx={{
                        color: 'primary.main',
                        '& .MuiSlider-thumb': {
                          width: 24,
                          height: 24,
                          bgcolor: 'primary.main'
                        },
                        '& .MuiSlider-track': {
                          height: 6,
                          bgcolor: 'primary.main'
                        },
                        '& .MuiSlider-rail': {
                          height: 6,
                          bgcolor: 'grey.600'
                        },
                        '& .MuiSlider-mark': {
                          bgcolor: 'grey.500'
                        },
                        '& .MuiSlider-markLabel': {
                          color: 'grey.300'
                        },
                        '& .MuiSlider-valueLabel': {
                          bgcolor: 'primary.main'
                        }
                      }}
                    />
                  </Box>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      color: 'white', 
                      textAlign: 'center',
                      mt: 2,
                      fontWeight: 600
                    }}
                  >
                    Level {inputs.shielding} / 10
                  </Typography>
                </Paper>
              </Box>

              {/* Asset Value */}
              <Box sx={{ mb: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    color: 'text.primary', 
                    mb: 3,
                    fontWeight: 600
                  }}
                >
                  Asset Value
                </Typography>
                <Paper 
                  elevation={1}
                  sx={{ 
                    p: 3, 
                    bgcolor: 'grey.900', 
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'grey.700'
                  }}
                >
                  <Box sx={{ px: 2 }}>
                    <Slider
                      value={inputs.value}
                      onChange={(e, value) => setInputs({ ...inputs, value: value })}
                      min={0}
                      max={100000000}
                      step={1000000}
                      marks={[
                        { value: 0, label: '$0' },
                        { value: 50000000, label: '$50M' },
                        { value: 100000000, label: '$100M' }
                      ]}
                      sx={{
                        color: 'primary.main',
                        '& .MuiSlider-thumb': {
                          width: 24,
                          height: 24,
                          bgcolor: 'primary.main'
                        },
                        '& .MuiSlider-track': {
                          height: 6,
                          bgcolor: 'primary.main'
                        },
                        '& .MuiSlider-rail': {
                          height: 6,
                          bgcolor: 'grey.600'
                        },
                        '& .MuiSlider-mark': {
                          bgcolor: 'grey.500'
                        },
                        '& .MuiSlider-markLabel': {
                          color: 'grey.300'
                        }
                      }}
                    />
                  </Box>
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      color: 'primary.300', 
                      textAlign: 'center',
                      mt: 2,
                      fontWeight: 700
                    }}
                  >
                    {usd(inputs.value)}
                  </Typography>
                </Paper>
              </Box>

              <Box sx={{ mt: 'auto' }}>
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
                  {loading ? 'Computing Forecast...' : 'Generate Forecast'}
                </Button>
                {loading && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary', textAlign: 'center' }}>
                      Analyzing space weather conditions...
                    </Typography>
                    <LinearProgress sx={{ borderRadius: 2, height: 6 }} />
                  </Box>
                )}
                {error && (
                  <Box sx={{ mt: 3 }}>
                    <Alert 
                      severity="error" 
                      sx={{ 
                        borderRadius: 3,
                        fontSize: '1rem'
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        Forecast Error
                      </Typography>
                      {error}
                    </Alert>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Forecast Results - Modified breakpoints */}
        <Grid item xs={12} md={6} lg={7}>
          <Card 
            elevation={3}
            sx={{ 
              borderRadius: 4, 
              height: '100%',
              border: '1px solid',
              borderColor: 'grey.200'
            }}
          >
            <CardContent sx={{ 
              p: { xs: 4, md: 5 }, 
              display: 'flex', 
              flexDirection: 'column',
              height: '100%'
            }}>
              <Typography 
                variant="h5" 
                sx={{ 
                  mb: 3, 
                  fontWeight: 700,
                  color: 'text.primary'
                }}
              >
                Forecast Results & Risk Assessment
              </Typography>
              <Divider sx={{ mb: 4, borderColor: 'grey.300' }} />

              {!data ? (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  flex: 1,
                  textAlign: 'center',
                  py: 8
                }}>
                  <Typography variant="h6" sx={{ mb: 2, color: 'text.primary' }}>
                    Ready to Generate Forecast
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400 }}>
                    Configure your asset parameters and click "Generate Forecast" to view real-time space weather analysis, risk probabilities, and insurance recommendations.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Key Metrics Chips */}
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
                      label={`Peak Kp: ${data.peak_predicted_kp_index}`} 
                      color="primary"
                      variant="filled"
                      sx={{ fontWeight: 600, height: 36 }}
                    />
                    <Chip 
                      label={`Kp CI: ${data.kp_confidence_interval?.[0]}–${data.kp_confidence_interval?.[1]}`} 
                      variant="outlined"
                      color="secondary"
                      sx={{ fontWeight: 600, height: 36 }}
                    />
                    <Chip 
                      label={`Loading Factor: 1.3`} 
                      variant="outlined"
                      color="info"
                      sx={{ fontWeight: 600, height: 36 }}
                    />
                  </Stack>

                  {/* Main Results */}
                  <Grid container spacing={4} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={4}>
                      <Stat
                        label="Storm Probability"
                        value={(data.anomaly_probability ?? 0).toFixed(4)}
                        secondary="Probability of space weather anomaly"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Stat
                        label="Expected Loss"
                        value={usd(data.expected_loss)}
                        secondary="Estimated financial impact"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Stat
                        label="Recommended Premium"
                        value={usd(data.insurance_premium)}
                        secondary="Suggested insurance premium"
                      />
                    </Grid>
                  </Grid>

                  {/* Summary */}
            

                  
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}