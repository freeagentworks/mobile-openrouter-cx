"use client"
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useChatStore } from '@/store/chat'
import { useSettingsStore } from '@/store/settings'
import { fetchAndSelectModels } from '@/lib/models'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Paperclip } from 'lucide-react'

export default function ChatPage() {
  const { messages, sendMessage, streamingId, newChat } = useChatStore()
  const { apiKey, selectedModel, setSelectedModel, models, setModels } = useSettingsStore()
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // 初回起動時にモデル一覧を取得
    if (!models || models.length === 0) {
      fetchAndSelectModels(apiKey).then((res) => {
        setModels(res.models)
        if (!selectedModel && res.defaultModel) setSelectedModel(res.defaultModel)
      }).catch(() => {})
    }
  }, [apiKey, models, selectedModel, setModels, setSelectedModel])

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingId])

  const canSend = useMemo(() => apiKey && (text.trim().length > 0 || imageFile), [apiKey, text, imageFile])

  async function onSend() {
    if (!apiKey) return alert('設定でOpenRouter APIキーを入力してください')
    const t = text.trim()
    setText('')
    const img = imageFile
    setImageFile(null)
    await sendMessage({ text: t, imageFile: img })
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2 sticky top-12 z-10 bg-white/80 dark:bg-neutral-950/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="text-sm text-neutral-500">モデル</div>
        <select
          className="flex-1 max-w-full bg-transparent border rounded px-3 py-1 text-sm"
          value={selectedModel ?? ''}
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          <option value="" disabled>モデルを選択</option>
          {models?.map(m => (
            <option key={m.id} value={m.id}>
              {m.id}{m.free ? ' (free)' : ''}
            </option>
          ))}
        </select>
        <button onClick={() => newChat()} className="text-sm border rounded px-3 py-1">新規</button>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-4 pb-28" style={{ paddingBottom: 'calc(7rem + env(safe-area-inset-bottom))' }}>
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-wrap prose prose-sm dark:prose-invert ${m.role === 'user' ? 'bg-neutral-900 text-neutral-100' : 'bg-neutral-100 dark:bg-neutral-900'}`}>
              {m.image && (
                <img src={m.image} alt="upload" className="rounded mb-2 max-h-64" />
              )}
              {m.markdown ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              ) : (
                <span>{m.content}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-800 p-3 sticky z-20 bg-white/80 dark:bg-neutral-950/80 backdrop-blur supports-[backdrop-filter]:bg-white/60" style={{ bottom: 'calc(3rem + env(safe-area-inset-bottom))' }}>
        <div className="flex items-center gap-2">
          {/* Hidden file input controlled by clip icon */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
          <button
            type="button"
            aria-label="画像を添付"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded border hover:bg-neutral-50 dark:hover:bg-neutral-900"
            title="画像を添付"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          {imageFile && (
            <span className="text-xs text-neutral-500 truncate max-w-[10rem]" title={imageFile.name}>
              {imageFile.name}
            </span>
          )}
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={apiKey ? 'メッセージを入力...' : 'APIキーを設定してください'}
            className="flex-1 bg-transparent border rounded px-3 py-2"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSend()
              }
            }}
          />
          <button
            onClick={onSend}
            disabled={!canSend}
            className="px-4 py-2 rounded bg-neutral-900 text-white disabled:opacity-50"
          >送信</button>
        </div>
      </div>
    </div>
  )
}
