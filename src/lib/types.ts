export type ChatRole = 'user' | 'assistant' | 'system'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
  markdown?: boolean
  image?: string | null
}

export type ORModel = {
  id: string
  name?: string
  context_length?: number
  pricing?: { prompt?: number; completion?: number; cached?: number }
  top_provider?: { max_output_tokens?: number }
  description?: string
  capabilities?: { vision?: boolean }
  // derived
  free?: boolean
  vision?: boolean
}

