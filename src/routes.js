import { Database } from './database.js'
import { getRequestBody } from './utils.js'

const database = new Database()

export async function handleRoutes(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const pathname = url.pathname
  const method = req.method

  
  if (method === 'POST' && pathname === '/tasks') {
    try {
      const body = await getRequestBody(req)
      const { title, description } = body

      
      if (!title || !description) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(
          JSON.stringify({
            message: 'title e description são obrigatórios.'
          })
        )
      }

      const task = database.createTask({ title, description })

      res.writeHead(201, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(task))
    } catch (error) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      return res.end(
        JSON.stringify({ message: 'Body inválido. Envie JSON válido.' })
      )
    }
  }


  if (method === 'GET' && pathname === '/tasks') {
    const title = url.searchParams.get('title')
    const description = url.searchParams.get('description')

    const tasks = database.listTasks({ title, description })

    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(tasks))
  }


  const taskIdMatch = pathname.match(/^\/tasks\/([^/]+)(\/complete)?$/)

 
  if (method === 'PUT' && taskIdMatch && !taskIdMatch[2]) {
    const id = taskIdMatch[1]
    const body = await getRequestBody(req)
    const { title, description } = body

    if (!title && !description) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      return res.end(
        JSON.stringify({
          message: 'Envie ao menos title ou description para atualizar.'
        })
      )
    }

    const updated = database.updateTask(id, { title, description })

    if (!updated) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ message: 'Tarefa não encontrada.' }))
    }

    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(updated))
  }

  // DELETE /tasks/:id
  if (method === 'DELETE' && taskIdMatch && !taskIdMatch[2]) {
    const id = taskIdMatch[1]

    const deleted = database.deleteTask(id)

    if (!deleted) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ message: 'Tarefa não encontrada.' }))
    }

    res.writeHead(204).end()
    return
  }

  if (method === 'PATCH' && taskIdMatch && taskIdMatch[2]) {
    const id = taskIdMatch[1]
    const result = database.toggleComplete(id)

    if (!result) {
      res.writeHead(404, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ message: 'Tarefa não encontrada.' }))
    }

    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(result))
  }

  // rota não encontrada
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ message: 'Rota não encontrada.' }))
}
