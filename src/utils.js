export async function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []

    req.on('data', chunk => {
      chunks.push(chunk)
    })

    req.on('end', () => {
      const bodyString = Buffer.concat(chunks).toString()

      if (!bodyString) {
        return resolve({})
      }

      try {
        const body = JSON.parse(bodyString)
        resolve(body)
      } catch (err) {
        reject(err)
      }
    })

    req.on('error', err => {
      reject(err)
    })
  })
}
