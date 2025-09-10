import { fetchModels } from './openrouter'
import { ORModel } from './types'

const DEFAULT_TEXT = 'google/gemini-2.0-flash-exp:free'
const DEFAULT_VISION = 'meta-llama/llama-4-maverick:free'

export async function fetchAndSelectModels(apiKey?: string | null): Promise<{ models: ORModel[]; defaultModel?: string }> {
  const models = await fetchModels(apiKey ?? undefined)
  const byProviderCap = balanceByProvider(models)
  const defaultModel = selectDefault(byProviderCap)
  return { models: byProviderCap, defaultModel }
}

function balanceByProvider(models: ORModel[]): ORModel[] {
  // Very simple provider balancing based on id prefix
  const byProv = new Map<string, ORModel[]>()
  for (const m of models) {
    const provider = m.id.split('/')[0] ?? 'other'
    if (!byProv.has(provider)) byProv.set(provider, [])
    byProv.get(provider)!.push(m)
  }
  const result: ORModel[] = []
  for (const [_, list] of byProv) {
    list.sort((a, b) => Number(b.free) - Number(a.free))
    for (const m of list.slice(0, 8)) result.push(m)
  }
  // Sort free first for UI convenience
  return result.sort((a,b)=> Number(b.free) - Number(a.free))
}

function selectDefault(models: ORModel[]): string | undefined {
  const hasText = models.find(m => m.id === DEFAULT_TEXT)
  if (hasText) return hasText.id
  // fallback: first free
  const free = models.find(m => m.free)
  return free?.id ?? models[0]?.id
}

export function pickModelForMessage(models: ORModel[] | undefined, current: string | undefined, hasImage: boolean): string | undefined {
  if (!hasImage) return current
  if (current && models?.find(m => m.id === current && m.vision)) return current
  const m = models?.find(m => m.vision && m.free)
  return m?.id ?? DEFAULT_VISION
}

