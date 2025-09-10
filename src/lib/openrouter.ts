import { ORModel } from './types'

const ORIGIN = 'https://openrouter.ai'

export async function fetchModels(apiKey?: string | null): Promise<ORModel[]> {
  const res = await fetch(`${ORIGIN}/api/v1/models`, {
    headers: {
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      'X-Title': 'Mobile OpenRouter CX',
    },
    // Browser will send Referer automatically
  })
  if (!res.ok) throw new Error('モデル取得に失敗しました')
  const json = await res.json()
  const models: ORModel[] = (json?.data ?? []).map((m: any) => ({
    id: m.id as string,
    name: m.name,
    context_length: m.context_length,
    pricing: m.pricing,
    top_provider: m.top_provider,
    description: m.description,
    capabilities: m.capabilities,
    free: String(m.id).endsWith(':free'),
    vision: Boolean(m.capabilities?.vision),
  }))
  return models
}

export type ChatPayload = {
  model: string
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: any }>
  temperature?: number
  top_p?: number
  stream?: boolean
}

export async function streamChat(
  apiKey: string,
  payload: ChatPayload,
  onToken: (token: string) => void,
): Promise<void> {
  const res = await fetch(`${ORIGIN}/api/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'X-Title': 'Mobile OpenRouter CX',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({ ...payload, stream: true }),
  })

  if (!res.ok || !res.body) throw new Error('ストリーミング開始に失敗しました')

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data:')) continue
      const data = trimmed.replace(/^data:\s*/, '')
      if (data === '[DONE]') return
      try {
        const json = JSON.parse(data)
        const delta = json?.choices?.[0]?.delta?.content ?? ''
        if (typeof delta === 'string' && delta.length > 0) onToken(delta)
        // Some providers may send tool/role etc; ignore for now
      } catch (_) {
        // ignore
      }
    }
  }
}

