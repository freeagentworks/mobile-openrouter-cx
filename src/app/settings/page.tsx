"use client"
import { useSettingsStore } from '@/store/settings'
import { useChatStore } from '@/store/chat'
import { useMemo } from 'react'

export default function SettingsPage() {
  const {
    apiKey, setApiKey,
    temperature, setTemperature,
    topP, setTopP,
    selectedModel,
    privacy, setPrivacy,
    models,
  } = useSettingsStore()
  const { clearHistory, exportHistory } = useChatStore()

  const freeSelected = useMemo(() => selectedModel?.endsWith(':free'), [selectedModel])

  return (
    <div className="p-4 space-y-6">
      <section>
        <h2 className="font-semibold mb-2">APIキー</h2>
        <input
          type="password"
          value={apiKey ?? ''}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-or-v1-..."
          className="w-full bg-transparent border rounded px-3 py-2"
        />
        <div className="text-xs text-neutral-500 mt-1">
          キーはlocalStorageにのみ保存します。サーバーには送信しません。
        </div>
        <a className="text-sm text-blue-600 hover:underline" href="https://openrouter.ai/" target="_blank" rel="noreferrer">OpenRouterでキー取得</a>
      </section>

      <section>
        <h2 className="font-semibold mb-2">LLMパラメータ</h2>
        <div className="space-y-3">
          <label className="block text-sm">Temperature: {temperature.toFixed(2)}
            <input type="range" min={0} max={2} step={0.01} value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} className="w-full"/>
          </label>
          <label className="block text-sm">Top-p: {topP.toFixed(2)}
            <input type="range" min={0} max={1} step={0.01} value={topP} onChange={(e) => setTopP(parseFloat(e.target.value))} className="w-full"/>
          </label>
        </div>
      </section>

      <section>
        <h2 className="font-semibold mb-2">プライバシー</h2>
        <div className="space-y-2 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={privacy.collect} onChange={(e)=> setPrivacy({ collect: e.target.checked })} disabled={freeSelected} />
            データ収集を許可
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={privacy.training} onChange={(e)=> setPrivacy({ training: e.target.checked })} disabled={freeSelected} />
            学習データとしての利用を許可
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={privacy.sharing} onChange={(e)=> setPrivacy({ sharing: e.target.checked })} disabled={freeSelected} />
            生成物の公開を許可
          </label>
          {freeSelected && (
            <div className="text-xs text-neutral-500">freeモデル使用時は自動的にすべて拒否されます。</div>
          )}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">履歴</h2>
        <div className="flex gap-2">
          <button onClick={clearHistory} className="border rounded px-3 py-2">全削除</button>
          <button onClick={exportHistory} className="border rounded px-3 py-2">エクスポート</button>
        </div>
        <div className="text-xs text-neutral-500">会話履歴は端末ローカル(Zustand+localStorage)で管理します。</div>
      </section>

      <section>
        <h2 className="font-semibold mb-2">利用可能モデル</h2>
        <div className="text-xs text-neutral-500 mb-2">起動時にOpenRouterから自動取得します。</div>
        <div className="border rounded p-2 max-h-40 overflow-auto text-sm space-y-1">
          {(models ?? []).map(m => (
            <div key={m.id} className="flex items-center justify-between">
              <span>{m.id}</span>
              <span className="text-neutral-500">{m.context_length ? `${m.context_length}` : ''}{m.vision ? ' • Vision' : ''}{m.free ? ' • free' : ''}</span>
            </div>
          ))}
          {(!models || models.length===0) && (<div className="text-neutral-500">未取得</div>)}
        </div>
      </section>
    </div>
  )
}

