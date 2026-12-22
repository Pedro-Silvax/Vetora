import express from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tools, orders, lockers, activity, conversations } from './data.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const distDir = path.resolve(__dirname, '../dist')
const PORT = Number(process.env.PORT) || 3000

const app = express()
app.use(express.json())

// --- API REST ---

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'vetora-express-api' })
})

// Ferramentas
app.get('/api/tools', (req, res) => {
  const { status, q } = req.query
  let result = tools

  if (typeof status === 'string' && status !== 'Todos') {
    result = result.filter((t) => t.status === status)
  }
  if (typeof q === 'string' && q.trim()) {
    const query = q.toLowerCase()
    result = result.filter((t) =>
      `${t.name} ${t.id} ${t.category}`.toLowerCase().includes(query),
    )
  }

  res.json(result)
})

app.get('/api/tools/:id', (req, res) => {
  const tool = tools.find((t) => t.id === req.params.id)
  if (!tool) return res.status(404).json({ error: 'Ferramenta não encontrada.' })
  return res.json(tool)
})

app.patch('/api/tools/:id', (req, res) => {
  const tool = tools.find((t) => t.id === req.params.id)
  if (!tool) return res.status(404).json({ error: 'Ferramenta não encontrada.' })

  const { status, note } = req.body ?? {}
  if (typeof status === 'string') {
    tool.status = status
    activity.unshift({
      time: 'Agora',
      person: 'Pedro Silva',
      action: `alterou o estado de ${tool.id} para “${status}”`,
      area: 'Ferramentas',
    })
  }
  if (typeof note === 'string' && note.trim()) {
    tool.maintenance = `${tool.maintenance} Nota: ${note.trim()}`
    activity.unshift({
      time: 'Agora',
      person: 'Pedro Silva',
      action: `adicionou uma nota de manutenção em ${tool.id}`,
      area: 'Ferramentas',
    })
  }

  return res.json(tool)
})

// Pedidos
app.get('/api/orders', (req, res) => {
  const { status } = req.query
  if (typeof status === 'string' && status !== 'Todos') {
    return res.json(orders.filter((o) => o.status === status))
  }
  return res.json(orders)
})

app.patch('/api/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id)
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' })

  const { status } = req.body ?? {}
  if (typeof status !== 'string' || !status.trim()) {
    return res.status(400).json({ error: 'Campo "status" é obrigatório.' })
  }

  order.status = status
  activity.unshift({
    time: 'Agora',
    person: 'Pedro Silva',
    action: `alterou o estado de ${order.id} para “${status}”`,
    area: 'Pedidos',
  })

  return res.json(order)
})

// Cacifos
app.get('/api/lockers', (_req, res) => {
  res.json(lockers)
})

app.get('/api/lockers/:id', (req, res) => {
  const locker = lockers.find((l) => l.id === req.params.id)
  if (!locker) return res.status(404).json({ error: 'Cacifo não encontrado.' })
  return res.json(locker)
})

// Registo de Atividade
app.get('/api/activity', (req, res) => {
  const { area } = req.query
  if (typeof area === 'string' && area !== 'Todas as áreas') {
    return res.json(activity.filter((a) => a.area === area))
  }
  return res.json(activity)
})

// Mensagens / Conversas
app.get('/api/conversations', (_req, res) => {
  res.json(conversations)
})

app.post('/api/conversations/:id/messages', (req, res) => {
  const conversation = conversations.find((c) => c.id === req.params.id)
  if (!conversation) return res.status(404).json({ error: 'Conversa não encontrada.' })

  const { text } = req.body ?? {}
  if (typeof text !== 'string' || !text.trim()) {
    return res.status(400).json({ error: 'Campo "text" é obrigatório.' })
  }

  const trimmed = text.trim()
  conversation.sent.push(trimmed)
  conversation.unread = 0
  activity.unshift({
    time: 'Agora',
    person: 'Pedro Silva',
    action: `respondeu a ${conversation.name}`,
    area: 'Mensagens',
  })

  return res.status(201).json(conversation)
})

// 404 para rotas /api inexistentes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint REST não encontrado.' })
})

// --- Ficheiros estáticos do front-end (build em /dist) ---
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))

  app.use((req, res, next) => {
    if (req.method !== 'GET') return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
} else {
  app.use((_req, res) => {
    res
      .status(503)
      .send('Build do front-end não encontrado. Execute "npm run build" antes de iniciar o servidor Express.')
  })
}

app.listen(PORT, () => {
  console.log(`Servidor Express rodando em http://localhost:${PORT}`)
})
