import http from 'node:http'
import { handleRoutes } from './routes.js'

const port = 3333

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  handleRoutes(req, res)
})

server.listen(port, () => {
  console.log(`Server rodando em http://localhost:${port}`)
})
