const rows = [['Acme','Courier delay',0],['Bharat Traders','Payment delay',0],['Coral Foods','Customs delay',0],['Delta Labs','Stock delay',0],
['Evergreen','Weather delay',0],['Falcon Co','Pickup delay',1],['Galaxy Mart','Packing delay',1],['Harbor Inc','Billing delay',1]]
const orders = rows.map(([title, note, done], i) => ({ id: 1001 + i, title, note, done: !!done }))

export const mockApi = () => ({
  name: 'mock-api',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      if (url.pathname !== '/orders') return next()
      const q = (url.searchParams.get('q') || '').toLowerCase()
      const timer = setTimeout(() => {
        res.statusCode = q === 'fail' ? 500 : 200
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(orders.filter(o => `${o.title} ${o.note}`.toLowerCase().includes(q))))
        console.log(`GET ${req.url} -> ${res.statusCode}${res.statusCode === 200 ? ' OK' : ''}`)
      }, 1500) // slow on purpose so aborts are visible
      res.on('close', () => clearTimeout(timer))
    })
  },
})