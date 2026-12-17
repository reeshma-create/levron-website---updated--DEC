import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { clientIp, processEnquiry, type EnquiryPayload } from './server/enquiry'

async function readJson(req: IncomingMessage): Promise<EnquiryPayload> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  if (chunks.length === 0) return {}
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as EnquiryPayload
}

async function handle(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'POST') {
    res.statusCode = 405
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }))
    return
  }

  try {
    const payload = await readJson(req)
    const result = await processEnquiry(payload, clientIp(req.headers as Record<string, string | string[] | undefined>))
    res.statusCode = result.status
    res.end(JSON.stringify(result.body))
  } catch {
    res.statusCode = 400
    res.end(JSON.stringify({ ok: false, error: 'Unable to read this enquiry. Please try again.' }))
  }
}

export function enquiryApiPlugin(): Plugin {
  return {
    name: 'enquiry-api',
    configureServer(server) {
      server.middlewares.use('/api/contact', (req, res) => {
        void handle(req, res)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/contact', (req, res) => {
        void handle(req, res)
      })
    },
  }
}
