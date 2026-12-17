let orders = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, title: `Order ${i + 1}`, done: i > 4 }))

export const mockApi = () => ({
  name: 'mock-api',
  configureServer(server) {
    server.middlewares.use('/api/orders', (req, res) => {
      const id = Number(req.url.split('/')[1]?.split('?')[0])
      let raw = ''
      req.on('data', c => (raw += c))
      req.on('end', () => setTimeout(() => {
        const body = raw ? JSON.parse(raw) : {}
        let status = 200, out = orders
        if (req.method === 'POST') {
          out = { id: Math.max(0, ...orders.map(o => o.id)) + 1, title: body.title, done: false }
          orders = [...orders, out]
          status = 201
        } else if (id && !orders.some(o => o.id === id)) {
          status = 404
        } else if (req.method === 'PATCH') {
          if (id === 5) status = 500 // forced failure for rollback demo
          else orders = orders.map(o => (o.id === id ? { ...o, ...body } : o))
          out = orders.find(o => o.id === id)
        } else if (req.method === 'DELETE') {
          orders = orders.filter(o => o.id !== id)
          out = { id }
        }
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(status < 400 ? out : { message: 'error' }))
        console.log(`${req.method} /orders${id ? '/' + id : ''} -> ${status}`)
      }, 600))
    })
  },
})