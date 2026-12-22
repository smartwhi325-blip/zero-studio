# ZERO // STUDIO

**ZERO-LOG ARCHITECTURE**（サーバー保存なし・バックエンドDBなし・外部アクセス解析ゼロ）で動作する、モバイルファーストのダーク系AI統合Webコンソールです。

- **Live App**: https://smartwhi325-blip.github.io/zero-studio/
- **Stack**: Pure Vanilla HTML / CSS / ES Modules (`index.html`, `styles.css`, `app.js`)
- **Storage**: 訪問者自身のブラウザ `localStorage` のみ（Panic Wipe による1タップ完全消去対応）

## 接続モード
1. **MODE A // 無料クラウドAI**：OpenRouter Free モデル自動抽出（`pricing.prompt === "0"`）＋ ブラウザ直接 SSE ストリーミング ＋ 画像マルチモーダル送信
2. **MODE B // 端末内ローカルAI**：WebGPU（`@mlc-ai/web-llm` 動的インポート）による完全端末内推論（APIキー不要）
3. **MODE C // G4スタジオ直結**：ユーザー設定の Gradio URL（`?__theme=dark` フル埋め込み ＆ `@gradio/client` API自動検出チャット）
