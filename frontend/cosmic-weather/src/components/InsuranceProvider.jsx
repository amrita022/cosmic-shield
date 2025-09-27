import React from 'react'
import { Box, Container, Typography, Card, CardContent, Stack, Chip, Button } from '@mui/material'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'

const providers = [
  {
    name: 'Lloyd’s Market',
    summary: 'A leading marketplace for space insurance with multiple syndicates underwriting launch and in-orbit cover, known for capacity and complex risk placement.',
    url: 'https://www.lloyds.com'
  },
  {
    name: 'AXA XL',
    summary: 'Global insurer with experience in launch, in-orbit, and third-party liability for satellites, offering tailored coverage for operators and manufacturers.',
    url: 'https://axaxl.com'
  },
  {
    name: 'Allianz Commercial',
    summary: 'Provides aerospace and satellite insurance solutions including launch, in-orbit, and ground risks backed by strong engineering expertise.',
    url: 'https://www.allianz.com'
  },
  {
    name: 'Marsh McLennan (Broker)',
    summary: 'Specialist broker placing satellite risks across global markets, assisting with capacity, wording, and claims for launch and in-orbit programs.',
    url: 'https://www.marsh.com'
  },
  {
    name: 'Willis Towers Watson (Broker)',
    summary: 'Brokerage with dedicated space practice, structuring launch and in-orbit programs and coordinating markets for complex placements.',
    url: 'https://www.wtwco.com'
  }
]

export default function InsuranceProviders() {
  return (
    <Box sx={{ py: 6, background: 'linear-gradient(135deg, #050507 0%, #0f0f14 100%)', minHeight: '100vh' }}>
      <Container maxWidth="md">
        <Typography
          variant="h4"
          sx={{
            textAlign: 'center',
            mb: 3,
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #06b6d4 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700
          }}
        >
          Top Satellite Insurance Providers
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', mb: 4 }}>
          A curated list of established insurers and brokers active in launch and in‑orbit satellite insurance. Use the links to learn more or contact their teams.
        </Typography>

        <Stack spacing={2}>
          {providers.map((p) => (
            <Card key={p.name} sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #0f0f14 0%, #1a1a22 100%)' }}>
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
                      <Chip label="Satellite Insurance" color="primary" variant="outlined" />
                    </Stack>
                    <Typography variant="h6" sx={{ mb: 0.5, wordBreak: 'break-word' }}>
                      {p.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {p.summary}
                    </Typography>
                  </Box>

                  <Button
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    endIcon={<OpenInNewIcon />}
                    variant="contained"
                    sx={{
                      whiteSpace: 'nowrap',
                      background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)'
                    }}
                  >
                    Visit site
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Container>
    </Box>
  )
}
