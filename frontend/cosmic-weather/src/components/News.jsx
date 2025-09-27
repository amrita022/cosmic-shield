import React, { useEffect, useMemo, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Button, Divider, Chip, Stack,
  LinearProgress, Alert, Grid, TextField, IconButton, Drawer, MenuItem, Select, FormControl, InputLabel
} from '@mui/material'
import { Refresh, Article, Public, Close } from '@mui/icons-material'

export default function News() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [items, setItems] = useState([])   // unified list: may include source/content
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('ALL') // ALL, SWPC, NASA, ESA
  const [drawer, setDrawer] = useState({ open: false, item: null })
  const pageSize = 12

  const refreshIndex = async () => {
    setLoading(true); setError(''); setItems([]); setPage(1)
    try {
      const r = await fetch(`http://localhost:3001/api/news-index?limit=500`)
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Failed to load news index')
      // Index-only: tag source for consistency
      const tagged = (json.items || []).map(it => ({ source: 'SWPC', ...it }))
      setItems(tagged)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const fetchAllSwpc = async () => {
    setLoading(true); setError(''); setItems([]); setPage(1)
    try {
      const r = await fetch(`http://localhost:3001/api/news-all?batch_size=25&per_request_delay=0.2`)
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Failed to load all SWPC news')
      const tagged = (json.items || []).map(it => ({ source: 'SWPC', ...it }))
      setItems(tagged)
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const fetchCosmic = async () => {
    setLoading(true); setError(''); setItems([]); setPage(1)
    try {
      const r = await fetch(`http://localhost:3001/api/cosmic-news?limit_per_source=80&per_request_delay=0.2`)
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Failed to load cosmic news')
      setItems(json.items || [])
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refreshIndex() }, [])

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase()
    return items.filter(it => {
      if (sourceFilter !== 'ALL' && (it.source || 'SWPC') !== sourceFilter) return false
      if (!q) return true
      return (it.title || '').toLowerCase().includes(q) ||
             (it.date  || '').toLowerCase().includes(q) ||
             (it.url   || '').toLowerCase().includes(q)
    })
  }, [items, filter, sourceFilter])

  const start = (page - 1) * pageSize
  const visible = filtered.slice(start, start + pageSize)
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))

  const openArticle = async (item) => {
    if (item.content && item.content.length > 0) {
      setDrawer({ open: true, item })
      return
    }
    // Fetch single article content if missing (SWPC only endpoint)
    try {
      setLoading(true)
      const r = await fetch('http://localhost:3001/api/news-articles', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ urls: [item.url] })
      })
      const json = await r.json()
      if (!r.ok || !json.success) throw new Error(json.error || 'Failed to load article')
      const content = (json.items?.[0]?.content || '')
      setDrawer({ open: true, item: { ...item, content } })
    } catch (e) {
      setError(String(e.message || e))
    } finally {
      setLoading(false)
    }
  }

  const SourceChip = ({ src }) => {
    const colors = { SWPC: 'primary', NASA: 'secondary', ESA: 'default' }
    return <Chip label={src || 'SWPC'} color={colors[src] || 'default'} />
  }

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>Cosmic News</Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2 }} alignItems={{ xs: 'stretch', md: 'center' }}>
        <TextField
          size="small"
          placeholder="Search title/date/url..."
          value={filter}
          onChange={e => { setFilter(e.target.value); setPage(1) }}
          sx={{ minWidth: 260 }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Source</InputLabel>
          <Select label="Source" value={sourceFilter} onChange={e => { setSourceFilter(e.target.value); setPage(1) }}>
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="SWPC">SWPC</MenuItem>
            <MenuItem value="NASA">NASA</MenuItem>
            <MenuItem value="ESA">ESA</MenuItem>
          </Select>
        </FormControl>

        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} variant="contained" onClick={refreshIndex} disabled={loading}>
            Index (SWPC)
          </Button>
          <Button startIcon={<Article />} variant="outlined" onClick={fetchAllSwpc} disabled={loading}>
            All SWPC (content)
          </Button>
          <Button startIcon={<Public />} variant="outlined" onClick={fetchCosmic} disabled={loading}>
            Cosmic (SWPC+NASA+ESA)
          </Button>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ ml: { md: 'auto' } }}>
          <Chip label={`Total: ${filtered.length}`} />
          <Chip label={`Page: ${page}/${totalPages}`} />
        </Stack>
      </Stack>

      {loading && <Box sx={{ mb: 2 }}><LinearProgress /></Box>}
      {error && <Box sx={{ mb: 2 }}><Alert severity="error">{error}</Alert></Box>}

      <Grid container spacing={2}>
        {visible.map((item) => (
          <Grid item xs={12} md={6} key={item.url}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent sx={{ p: { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: 'wrap' }}>
                  <SourceChip src={item.source} />
                  <Chip label={item.date || 'Date: —'} variant="outlined" />
                </Stack>
                <Typography variant="h6" sx={{ mb: 1 }}>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1, wordBreak: 'break-all' }}>
                  {item.url}
                </Typography>
                <Divider sx={{ mb: 1 }} />
                <Typography
                  variant="body2"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    display: '-webkit-box',
                    WebkitLineClamp: 6,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    mb: 2
                  }}
                >
                  {(item.content && item.content.length > 0)
                    ? item.content
                    : 'Open to fetch and read full article.'}
                </Typography>
                <Box sx={{ mt: 'auto' }}>
                  <Button size="small" onClick={() => openArticle(item)}>
                    {(item.content && item.content.length > 0) ? 'Open' : 'Fetch & Open'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pager */}
      <Stack direction="row" spacing={1} sx={{ mt: 3 }} alignItems="center">
        <Button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Prev</Button>
        <Chip label={`${start + 1}-${Math.min(start + pageSize, filtered.length)} of ${filtered.length}`} />
        <Button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>Next</Button>
      </Stack>

      {/* Article Drawer */}
      <Drawer
        anchor="right"
        open={drawer.open}
        onClose={() => setDrawer({ open: false, item: null })}
        PaperProps={{ sx: { width: { xs: '100%', sm: 560 } } }}
      >
        <Box sx={{ p: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="h6" sx={{ pr: 2 }}>
              {drawer.item?.title || 'Article'}
            </Typography>
            <IconButton onClick={() => setDrawer({ open: false, item: null })}><Close /></IconButton>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {(drawer.item?.source || 'SWPC')} • {drawer.item?.date || '—'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, wordBreak: 'break-all' }}>
            {drawer.item?.url || '—'}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {drawer.item?.content || 'No content available.'}
          </Typography>
        </Box>
      </Drawer>
    </Box>
  )
}
