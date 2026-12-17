import { clientIp, processEnquiry, type EnquiryPayload } from '../server/enquiry'

type ContactRequest = {
  method?: string
  body?: EnquiryPayload | string
  headers: Record<string, string | string[] | undefined>
}

function readBody(body: ContactRequest['body']): EnquiryPayload {
  if (!body) return {}
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as EnquiryPayload
    } catch {
      return {}
    }
  }
  return body
}

type ContactResponse = {
  setHeader: (name: string, value: string) => void
  status: (code: number) => ContactResponse
  json: (body: unknown) => void
  end: () => void
}

export default async function handler(req: ContactRequest, res: ContactResponse) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' })
    return
  }

  const result = await processEnquiry(readBody(req.body), clientIp(req.headers))
  res.status(result.status).json(result.body)
}
