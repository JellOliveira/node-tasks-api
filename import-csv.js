import fs from 'node:fs'
import { parse } from 'csv-parse'
import http from 'node:http'

function createTask({ title, description }) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ title, description })

    const options = {
      hostname: 'localhost',
      port: 3333,
      path: '/tasks',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }

    const req = http.request(options, res => {
      const chunks = []

      res.on('data', chunk => chunks.push(chunk))
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString()
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(body))
        } else {
          reject(
            new Error(
              `Erro ao criar task: ${res.statusCode} - ${body || 'sem resposta'}`
            )
          )
        }
      })
    })

    req.on('error', err => reject(err))
    req.write(data)
    req.end()
  })
}

async function importCSV() {
  const filePath = new URL('./tasks.csv', import.meta.url)

  const stream = fs.createReadStream(filePath)

  const parser = stream.pipe(
    parse({
      delimiter: ',',
      from_line: 2,
      skip_empty_lines: true
    })
  )

  for await (const record of parser) {
    const [title, description] = record

    console.log(`Importando task: ${title} - ${description}`)

    try {
      await createTask({ title, description })
      console.log('✔ Task criada com sucesso')
    } catch (error) {
      console.error('✖ Erro ao criar task:', error.message)
    }
  }

  console.log('Importação finalizada')
}

importCSV().catch(err => {
  console.error('Erro geral na importação:', err)
})
