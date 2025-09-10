"use client"
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ChatMessage } from '@/lib/types'
import { fileToDataUrl } from '@/lib/images'
import { streamChat } from '@/lib/openrouter'
import { useSettingsStore } from './settings'
import { pickModelForMessage } from '@/lib/models'

type SendInput = { text: string; imageFile: File | null }

type ChatState = {
  messages: ChatMessage[]
  streamingId: string | null
}

type ChatActions = {
  newChat: () => void
  clearHistory: () => void
  exportHistory: () => void
  sendMessage: (input: SendInput) => Promise<void>
}

const id = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

function dedupeById<T extends { id: string }>(arr: T[]): T[] {
  const seen = new Set<string>()
  const out: T[] = []
  for (const item of arr) {
    if (typeof item.id !== 'string') {
      // 補正: idが無い/不正なら新規採番
      ;(item as any).id = id()
    }
    if (seen.has(item.id)) continue
    seen.add(item.id)
    out.push(item)
  }
  return out
}

export const useChatStore = create<ChatState & ChatActions>()(
  persist(
    (set, get) => ({
      messages: [],
      streamingId: null,
      newChat: () => set({ messages: [], streamingId: null }),
      clearHistory: () => set({ messages: [] }),
      exportHistory: () => {
        const blob = new Blob([JSON.stringify(get().messages, null, 2)], { type: 'application/json' })
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = `chat-${new Date().toISOString()}.json`
        a.click()
      },
      sendMessage: async ({ text, imageFile }) => {
        const settings = useSettingsStore.getState()
        const apiKey = settings.apiKey
        if (!apiKey) throw new Error('APIキー未設定')

        const image = imageFile ? await fileToDataUrl(imageFile) : null
        const mUser: ChatMessage = { id: id(), role: 'user', content: text, image, markdown: false }

        // 直前の履歴をキャプチャし、ユーザー発話を1回だけ追加
        const prev = get().messages
        const next = [...prev, mUser]

        const hasImage = Boolean(image)
        const model = pickModelForMessage(settings.models, settings.selectedModel, hasImage) ?? settings.selectedModel

        const mAssistant: ChatMessage = { id: id(), role: 'assistant', content: '', markdown: true }
        // ユーザー発話とアシスタントの空メッセージをまとめて反映（重複防止）
        set({ messages: dedupeById([...next, mAssistant]), streamingId: mAssistant.id })

        const payload = {
          model: model!,
          messages: buildORMessages(next),
          temperature: settings.temperature,
          top_p: settings.topP,
        }

        try {
          await streamChat(apiKey, payload, (token) => {
            const current = get().messages
            const idx = current.findIndex((x) => x.id === mAssistant.id)
            if (idx >= 0) {
              const updated = [...current]
              updated[idx] = { ...updated[idx], content: updated[idx].content + token }
              set({ messages: updated })
            }
          })
        } catch (e) {
          const current = get().messages
          const idx = current.findIndex((x) => x.id === mAssistant.id)
          if (idx >= 0) {
            const updated = [...current]
            updated[idx] = { ...updated[idx], content: 'エラーが発生しました。モデルやAPIキーを確認してください。', markdown: false }
            set({ messages: updated })
          }
        } finally {
          set({ streamingId: null })
        }
      },
    }),
    {
      name: 'or-chat',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState: any) => {
        if (persistedState && Array.isArray(persistedState.messages)) {
          persistedState.messages = dedupeById(persistedState.messages)
        }
        return persistedState
      },
    },
  ),
)

function buildORMessages(history: ChatMessage[]) {
  // Convert to OpenAI/OpenRouter format
  return history.map((m) => {
    if (m.role === 'user' && m.image) {
      return {
        role: 'user' as const,
        content: [
          { type: 'text', text: m.content },
          { type: 'image_url', image_url: m.image },
        ],
      }
    }
    return { role: m.role as 'user' | 'assistant' | 'system', content: m.content }
  })
}
