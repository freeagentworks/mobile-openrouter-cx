export default function GuidePage() {
  return (
    <div className="p-4 space-y-4">
      <h1 className="text-lg font-semibold">使い方</h1>
      <ol className="list-decimal pl-6 space-y-2 text-sm leading-6">
        <li>設定ページで OpenRouter API キーを入力します。</li>
        <li>チャット画面でモデルを選択します（freeモデル推奨）。</li>
        <li>メッセージを入力し、必要に応じて画像を添付して送信します。</li>
        <li>履歴や設定は端末ローカルに保存され、サーバーへ送信しません。</li>
      </ol>
      <p className="text-sm text-neutral-500">注: ストリーミング表示・画像解析はモデルにより挙動が異なる場合があります。</p>
    </div>
  )
}

