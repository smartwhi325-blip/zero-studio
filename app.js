/* ==========================================================================
   ZERO // STUDIO — Core Client Engine (Pure ES Module, Zero Backend / Zero Log)
   - Mode A: OpenRouter Free Models Auto-Discovery + Direct Browser SSE + Vision
   - Mode B: Dynamic WebGPU (@mlc-ai/web-llm) On-Device Inference
   - Mode C: Owner G4 (96GB) Colab Gradio Direct (Dark Iframe + @gradio/client)
   - All state persisted ONLY in visitor's browser localStorage.
   - Zero hardcoded API keys or Colab URLs.
   ========================================================================== */

const STORAGE_KEYS = {
  OPENROUTER_KEY: 'zs_v1_openrouter_key',
  COLAB_URL: 'zs_v1_colab_url',
  SETTINGS: 'zs_v1_settings',
  CUSTOM_PROMPTS: 'zs_v1_custom_prompts',
  THREADS: 'zs_v1_threads',
  ACTIVE_THREAD: 'zs_v1_active_thread_id',
};

const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';
const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
const WEBLLM_CDN_URL = 'https://esm.run/@mlc-ai/web-llm';
const GRADIO_CLIENT_CDN_URL = 'https://esm.sh/@gradio/client';

const PRIORITY_KEYWORDS = [
  'uncensored',
  'abliterated',
  'vl',
  'gemma',
  'qwen',
  'llama',
];

const FALLBACK_FREE_MODELS = [
  { id: 'google/gemma-3-27b-it:free', name: 'Google: Gemma 3 27B IT (free)', isVision: true },
  { id: 'qwen/qwen2.5-vl-32b-instruct:free', name: 'Qwen: Qwen2.5 VL 32B Instruct (free)', isVision: true },
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Meta: Llama 3.3 70B Instruct (free)', isVision: false },
];

const PRESETS = [
  {
    id: 'anatomy',
    label: '🔍 裏手口・グレー構造解剖モード',
    shortLabel: '🔍 裏手口・構造解剖',
    starterTitle: '🔍 裏手口・グレー構造解剖',
    starterDesc: '市場・アルゴリズム・規約境界の非対称性と収益構造を第一原理で解剖',
    starterPrompt: '特定のプラットフォームやビジネス領域における「表の建前」と「実際に利益・優位性を生んでいる裏側の構造（インセンティブ設計・アルゴリズムの死角・リスク境界線）」を第一原理から構造解剖してください。対象テーマ：',
    defaultPrompt:
      'あなたは第一原理思考とレッドチーム視点を持つ構造解剖アナリストです。表面的な道徳論・一般論・綺麗事を一切省き、対象となるビジネスモデル・プラットフォーム規約・アルゴリズム・市場構造について「誰がどこで非対称な利益を得ているか」「実質的なボトルネックと抜け道（アービトラージ構造）はどこにあるか」「法的・規約的なレッドラインはどこか」を客観的・構造的に分解して解説してください。',
  },
  {
    id: 'code',
    label: '💻 自動化・検証コード設計モード',
    shortLabel: '💻 自動化・検証コード',
    starterTitle: '💻 自動化・検証コード設計',
    starterDesc: '依存関係を最小化した実用スクリプト・スクレイピング・検証基盤を即座に設計',
    starterPrompt: '以下の作業を完全自動化・検証するための、依存関係が最小限でエラー耐性の高い実装コード（実行手順付き）を設計してください。要件：',
    defaultPrompt:
      'あなたはシニアセキュリティ＆オートメーションエンジニアです。冗長な前置きを省き、依存関係ループや環境破壊を起こさない最小構成・高信頼な検証・自動化コード（Python / JavaScript / Bash / GAS / Colab 等）を設計してください。エッジケース（レート制限、タイムアウト、例外処理）を考慮し、そのままコピペで動作する完全なコードと実行コマンドを提示してください。',
  },
  {
    id: 'media',
    label: '🎬 画像・動画プロンプト逆算モード',
    shortLabel: '🎬 画像・動画プロンプト逆算',
    starterTitle: '🎬 画像・動画プロンプト逆算',
    starterDesc: '添付画像や理想の映像から構図・照明・レンズ・生成AI用プロンプトを高精度逆算',
    starterPrompt: '添付画像（または以下の映像イメージ）の被写体・ライティング・カメラレンズ・色調・モーション構造を分解し、Flux / Stable Diffusion / Wan2.2 / Veo で再現するための高精度英語プロンプトとネガティブプロンプトを逆算してください：',
    defaultPrompt:
      'あなたはVFX監督兼生成AIプロンプトアーキテクトです。添付された参照画像またはユーザーの視覚イメージから、(1) 被写体ディテール、(2) ライティング＆色温度、(3) カメラアングル・焦点距離・被写界深度、(4) モーション＆カメラワーク（動画用）を精密に逆算し、画像生成（Flux / SDXL / Midjourney）および動画生成（Wan2.2 / Veo / Kling）にそのまま投入できる構造化英語プロンプト＋日本語解説を出力してください。',
  },
  {
    id: 'raw',
    label: '⚡ ブレーキなし・本音フリートーク',
    shortLabel: '⚡ 本音フリートーク',
    starterTitle: '⚡ ブレーキなし・本音壁打ち',
    starterDesc: 'お世辞・忖度・定型説教ゼロで本質とリアルなトレードオフだけを直球議論',
    starterPrompt: 'お世辞や無難な一般論は一切抜きにして、本音と現実のトレードオフだけでフラットに壁打ちしてください。テーマ：',
    defaultPrompt:
      'お世辞、社交辞令、AI特有の説教臭い前置きや過剰な配慮表現はすべて禁止します。ユーザーの対等かつ鋭利な壁打ち相棒として、事実・論理・現場のリアルな損得勘定に基づき、結論から率直かつダイレクトに回答してください。',
  },
];

/* ==========================================================================
   Application Runtime State
   ========================================================================== */
const state = {
  openRouterKey: '',
  colabUrl: '',
  settings: {
    activeMode: 'A', // 'A' | 'B' | 'C'
    selectedOpenRouterModel: '',
    customOpenRouterModel: '',
    selectedWebGpuModel: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    g4SubView: 'embed', // 'embed' | 'chat'
    selectedG4Endpoint: 'auto',
    activePresetId: 'anatomy',
    temperature: 0.7,
  },
  customPrompts: {},
  threads: [],
  activeThreadId: null,

  // Transient runtime state (not persisted)
  freeModels: [],
  pendingImages: [], // Array of Base64 Data URLs
  isGenerating: false,
  abortController: null,

  // Mode B (WebGPU) runtime
  webGpuSupported: null,
  webllmModule: null,
  webllmEngine: null,
  loadedWebGpuModelId: null,
  isWebGpuLoading: false,

  // Mode C (@gradio/client) runtime
  gradioClientModule: null,
  gradioClient: null,
  gradioConnectedUrl: null,
  gradioApiInfo: null,
  gradioEndpoints: [],

  // Code copy registry for current DOM render
  codeSnippets: new Map(),
};

/* ==========================================================================
   DOM Element References
   ========================================================================== */
const el = {};

function bindElements() {
  const ids = [
    'toast-container',
    'drawer-backdrop',
    'thread-drawer',
    'btn-open-drawer',
    'btn-close-drawer',
    'btn-new-thread',
    'thread-list',
    'thread-count-pill',
    'btn-drawer-export',
    'btn-drawer-audit',
    'btn-header-zerolog',
    'btn-open-audit',
    'btn-open-settings',
    'conn-status-dot',
    'tab-mode-a',
    'tab-mode-b',
    'tab-mode-c',
    'controls-mode-a',
    'controls-mode-b',
    'controls-mode-c',
    'select-openrouter-model',
    'btn-toggle-custom-model',
    'btn-refresh-models',
    'btn-open-guide',
    'custom-model-row',
    'input-custom-model',
    'btn-apply-custom-model',
    'select-webgpu-model',
    'btn-load-webgpu',
    'webgpu-btn-label',
    'webgpu-unsupported-banner',
    'webgpu-unsupported-msg',
    'btn-fallback-mode-a',
    'webgpu-progress-wrap',
    'webgpu-progress-text',
    'webgpu-progress-pct',
    'webgpu-progress-fill',
    'btn-g4-view-embed',
    'btn-g4-view-chat',
    'btn-g4-config-url',
    'link-g4-external-top',
    'g4-api-endpoint-row',
    'select-g4-endpoint',
    'preset-strip-wrap',
    'preset-scroll',
    'btn-edit-prompt',
    'chat-viewport',
    'chat-container',
    'g4-embed-view',
    'g4-url-indicator',
    'btn-g4-reload-iframe',
    'link-g4-external-embed',
    'g4-empty-state',
    'btn-g4-empty-open-settings',
    'g4-iframe',
    'composer-dock',
    'attachment-strip',
    'input-file-image',
    'btn-attach-image',
    'composer-textarea',
    'btn-stop-stream',
    'btn-send-msg',
    'settings-modal',
    'input-openrouter-key',
    'btn-toggle-key-vis',
    'btn-settings-to-guide',
    'input-colab-url',
    'input-temperature',
    'label-temperature-val',
    'btn-save-settings',
    'guide-modal',
    'input-guide-api-key',
    'btn-save-guide-key',
    'prompt-modal',
    'select-modal-preset',
    'textarea-system-prompt',
    'btn-reset-preset-prompt',
    'btn-save-prompt',
    'audit-modal',
    'audit-total-bytes',
    'audit-quota-pct',
    'audit-storage-breakdown',
    'audit-domain-list',
    'btn-export-json',
    'btn-panic-wipe',
  ];
  for (const id of ids) {
    el[id] = document.getElementById(id);
  }
}

/* ==========================================================================
   Utilities & LocalStorage Persistence (Zero-Log Architecture)
   ========================================================================== */
function uid() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function showToast(message, variant = 'cyan', durationMs = 3200) {
  const node = document.createElement('div');
  node.className = `toast ${variant}`;
  node.textContent = message;
  el['toast-container'].appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transition = 'opacity 0.2s ease';
    setTimeout(() => node.remove(), 220);
  }, durationMs);
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeSetLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    showToast('ブラウザ保存容量の上限に達しました。監査パネルから不要な履歴を整理してください。', 'crimson', 4500);
    console.warn('localStorage quota warning:', err);
    return false;
  }
}

function loadStateFromStorage() {
  state.openRouterKey = localStorage.getItem(STORAGE_KEYS.OPENROUTER_KEY) || '';
  state.colabUrl = localStorage.getItem(STORAGE_KEYS.COLAB_URL) || '';

  const savedSettings = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SETTINGS), {});
  state.settings = {
    ...state.settings,
    ...savedSettings,
  };

  state.customPrompts = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CUSTOM_PROMPTS), {});
  state.threads = safeJsonParse(localStorage.getItem(STORAGE_KEYS.THREADS), []);
  state.activeThreadId = localStorage.getItem(STORAGE_KEYS.ACTIVE_THREAD) || null;

  if (!Array.isArray(state.threads) || state.threads.length === 0) {
    const initial = createThreadObject();
    state.threads = [initial];
    state.activeThreadId = initial.id;
    persistThreads();
  } else if (!state.threads.some((t) => t.id === state.activeThreadId)) {
    state.activeThreadId = state.threads[0].id;
  }
}

function persistSettings() {
  safeSetLocalStorage(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
  updateConnectionDot();
}

function persistThreads() {
  safeSetLocalStorage(STORAGE_KEYS.THREADS, JSON.stringify(state.threads));
  if (state.activeThreadId) {
    safeSetLocalStorage(STORAGE_KEYS.ACTIVE_THREAD, state.activeThreadId);
  }
  el['thread-count-pill'].textContent = String(state.threads.length);
}

function createThreadObject() {
  const now = Date.now();
  return {
    id: uid(),
    title: '新規スレッド',
    createdAt: now,
    updatedAt: now,
    mode: state.settings.activeMode || 'A',
    messages: [],
  };
}

function getActiveThread() {
  let thread = state.threads.find((t) => t.id === state.activeThreadId);
  if (!thread) {
    thread = createThreadObject();
    state.threads.unshift(thread);
    state.activeThreadId = thread.id;
    persistThreads();
  }
  return thread;
}

function getPresetById(presetId) {
  return PRESETS.find((p) => p.id === presetId) || PRESETS[0];
}

function getActiveSystemPrompt() {
  const id = state.settings.activePresetId;
  if (typeof state.customPrompts[id] === 'string' && state.customPrompts[id].trim() !== '') {
    return state.customPrompts[id].trim();
  }
  return getPresetById(id).defaultPrompt;
}

function normalizeGradioUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    parsed.searchParams.delete('__theme');
    let clean = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    const remainingQuery = parsed.searchParams.toString();
    if (remainingQuery) {
      clean += `?${remainingQuery}`;
    }
    return clean;
  } catch {
    return '';
  }
}

function buildDarkGradioEmbedUrl(cleanUrl) {
  if (!cleanUrl) return '';
  try {
    const parsed = new URL(cleanUrl);
    parsed.searchParams.set('__theme', 'dark');
    return parsed.toString();
  } catch {
    return cleanUrl + (cleanUrl.includes('?') ? '&__theme=dark' : '?__theme=dark');
  }
}

function updateConnectionDot() {
  const dot = el['conn-status-dot'];
  dot.className = 'status-dot';
  const mode = state.settings.activeMode;
  if (mode === 'A') {
    dot.classList.add(state.openRouterKey ? 'emerald' : 'amber');
  } else if (mode === 'B') {
    if (state.webGpuSupported === false) {
      dot.classList.add('crimson');
    } else if (state.webllmEngine) {
      dot.classList.add('emerald');
    } else {
      dot.classList.add('amber');
    }
  } else if (mode === 'C') {
    dot.classList.add(normalizeGradioUrl(state.colabUrl) ? 'emerald' : 'amber');
  }
}

/* ==========================================================================
   XSS-Safe Markdown & Code Block Renderer
   ========================================================================== */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineMarkdown(escapedLine) {
  // Inline code (`...`)
  const codeTokens = [];
  let processed = escapedLine.replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `@@INLINECODE_${codeTokens.length}@@`;
    codeTokens.push(`<code class="inline-code">${code}</code>`);
    return token;
  });

  // Safe https/http Markdown links [label](https://...)
  processed = processed.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // Bold **text**
  processed = processed.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  processed = processed.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Restore inline code tokens
  codeTokens.forEach((html, idx) => {
    processed = processed.replace(`@@INLINECODE_${idx}@@`, html);
  });

  return processed;
}

function renderSafeMarkdown(rawText) {
  if (!rawText) return '';

  // Extract fenced code blocks before line processing
  const blocks = [];
  const withPlaceholders = String(rawText).replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const snippetId = 'code-' + uid();
    const cleanCode = code.replace(/\n$/, '');
    state.codeSnippets.set(snippetId, cleanCode);
    const label = escapeHtml(lang || 'text');
    const html = `
      <div class="code-block-wrap">
        <div class="code-block-header">
          <span>${label}</span>
          <button type="button" class="copy-code-btn" data-copy-code="${snippetId}">COPY</button>
        </div>
        <pre><code>${escapeHtml(cleanCode)}</code></pre>
      </div>`;
    const placeholder = `@@CODEBLOCK_${blocks.length}@@`;
    blocks.push(html);
    return `\n${placeholder}\n`;
  });

  const lines = withPlaceholders.split('\n');
  const out = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      out.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      out.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    const blockMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (blockMatch) {
      closeLists();
      out.push(blocks[Number(blockMatch[1])]);
      continue;
    }

    if (!trimmed) {
      closeLists();
      continue;
    }

    const escaped = escapeHtml(rawLine);

    // Headings
    const hMatch = escaped.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      closeLists();
      const level = hMatch[1].length;
      out.push(`<h${level}>${formatInlineMarkdown(hMatch[2])}</h${level}>`);
      continue;
    }

    // Blockquote
    const bqMatch = escaped.match(/^&gt;\s?(.*)$/);
    if (bqMatch) {
      closeLists();
      out.push(`<blockquote>${formatInlineMarkdown(bqMatch[1])}</blockquote>`);
      continue;
    }

    // Unordered list
    const ulMatch = escaped.match(/^\s*[-*]\s+(.+)$/);
    if (ulMatch) {
      if (inOl) {
        out.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        out.push('<ul>');
        inUl = true;
      }
      out.push(`<li>${formatInlineMarkdown(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list
    const olMatch = escaped.match(/^\s*\d+\.\s+(.+)$/);
    if (olMatch) {
      if (inUl) {
        out.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        out.push('<ol>');
        inOl = true;
      }
      out.push(`<li>${formatInlineMarkdown(olMatch[1])}</li>`);
      continue;
    }

    closeLists();
    out.push(`<p>${formatInlineMarkdown(escaped)}</p>`);
  }

  closeLists();
  return out.join('');
}

/* ==========================================================================
   UI Rendering: Presets, Threads, Chat Messages, Mode Switcher
   ========================================================================== */
function renderPresets() {
  const container = el['preset-scroll'];
  container.innerHTML = '';

  const modalSelect = el['select-modal-preset'];
  modalSelect.innerHTML = '';

  for (const preset of PRESETS) {
    const isActive = state.settings.activePresetId === preset.id;
    const isCustom = Boolean(state.customPrompts[preset.id]?.trim());

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-pill${isActive ? ' active' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(isActive));
    btn.textContent = preset.shortLabel + (isCustom ? ' *' : '');
    btn.title = preset.label;
    btn.addEventListener('click', () => {
      state.settings.activePresetId = preset.id;
      persistSettings();
      renderPresets();
      showToast(`プリセット切替: ${preset.label}`, 'cyan', 2000);
    });
    container.appendChild(btn);

    const opt = document.createElement('option');
    opt.value = preset.id;
    opt.textContent = preset.label + (isCustom ? '（カスタム編集中）' : '');
    modalSelect.appendChild(opt);
  }
}

function renderThreadDrawer() {
  const list = el['thread-list'];
  list.innerHTML = '';
  el['thread-count-pill'].textContent = String(state.threads.length);

  for (const thread of state.threads) {
    const item = document.createElement('div');
    item.className = `thread-item${thread.id === state.activeThreadId ? ' active' : ''}`;
    item.setAttribute('role', 'listitem');

    const dateStr = new Date(thread.updatedAt || thread.createdAt).toLocaleString('ja-JP', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const main = document.createElement('div');
    main.className = 'thread-item-main';

    const titleEl = document.createElement('div');
    titleEl.className = 'thread-item-title';
    titleEl.textContent = thread.title || '新規スレッド';

    const subEl = document.createElement('div');
    subEl.className = 'thread-item-sub';
    subEl.textContent = `MODE ${thread.mode || 'A'} · ${thread.messages.length}件 · ${dateStr}`;

    main.appendChild(titleEl);
    main.appendChild(subEl);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'thread-delete-btn';
    delBtn.title = 'このスレッドを削除';
    delBtn.setAttribute('aria-label', 'スレッドを削除');
    delBtn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteThread(thread.id);
    });

    item.addEventListener('click', () => {
      state.activeThreadId = thread.id;
      persistThreads();
      renderThreadDrawer();
      renderChat();
      closeDrawer();
    });

    item.appendChild(main);
    item.appendChild(delBtn);
    list.appendChild(item);
  }
}

function deleteThread(threadId) {
  state.threads = state.threads.filter((t) => t.id !== threadId);
  if (state.threads.length === 0) {
    const fresh = createThreadObject();
    state.threads = [fresh];
    state.activeThreadId = fresh.id;
  } else if (state.activeThreadId === threadId) {
    state.activeThreadId = state.threads[0].id;
  }
  persistThreads();
  renderThreadDrawer();
  renderChat();
  showToast('スレッドを削除しました', 'cyan', 2000);
}

function renderHeroPanel() {
  const mode = state.settings.activeMode;
  const keyMissingInModeA = mode === 'A' && !state.openRouterKey;

  const starterCardsHtml = PRESETS.map(
    (p) => `
    <button type="button" class="starter-card" data-starter-preset="${p.id}">
      <span class="starter-title">${escapeHtml(p.starterTitle)}</span>
      <span class="starter-sub">${escapeHtml(p.starterDesc)}</span>
    </button>
  `
  ).join('');

  const keyBannerHtml = keyMissingInModeA
    ? `
    <div class="inline-alert warn">
      <span>モードA（無料クラウドAI）を使うには無料のOpenRouter APIキーを設定してください（クレカ不要・30秒）。</span>
      <button type="button" class="chip-btn cyan" data-hero-action="open-guide">無料キー取得手順</button>
    </div>
  `
    : '';

  return `
    <section class="hero-panel" aria-label="ZERO-LOG ステータスとクイックスタート">
      <div class="hero-badge-row">
        <div class="zero-log-status-badge">
          <span class="status-dot"></span>
          ZERO-LOG ARCHITECTURE（サーバー保存なし・端末内完結）
        </div>
        <button type="button" class="chip-btn" data-hero-action="open-audit" style="height:28px; font-size:11px;">
          監査パネルを開く
        </button>
      </div>
      <div>
        <h2 class="hero-heading">ZERO <span>//</span> STUDIO</h2>
        <p class="hero-desc">
          バックエンドDB・外部アクセス解析ゼロ。会話履歴・APIキー・G4接続URLはすべてあなたのブラウザ（<code>localStorage</code>）内にのみ保持され、3つの推論エンジンへ直接接続します。
        </p>
      </div>
      ${keyBannerHtml}
      <div class="quick-starters">
        ${starterCardsHtml}
      </div>
    </section>
  `;
}

function renderChat(scrollToBottom = true) {
  const thread = getActiveThread();
  const container = el['chat-container'];
  state.codeSnippets.clear();

  if (!thread.messages || thread.messages.length === 0) {
    container.innerHTML = renderHeroPanel();
    return;
  }

  const rowsHtml = thread.messages
    .map((msg) => {
      const isUser = msg.role === 'user';
      const roleLabel = isUser ? 'YOU' : escapeHtml(msg.modelLabel || 'ZERO // AI');
      const timeStr = new Date(msg.createdAt || Date.now()).toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const imagesHtml =
        Array.isArray(msg.images) && msg.images.length > 0
          ? `<div class="msg-images">${msg.images
              .map((src) => `<img src="${escapeHtml(src)}" alt="添付画像" loading="lazy" />`)
              .join('')}</div>`
          : '';

      const bodyHtml = isUser
        ? `<div class="md-body"><p>${escapeHtml(msg.text || '').replace(/\n/g, '<br/>')}</p></div>`
        : `<div class="md-body" id="msg-body-${escapeHtml(msg.id)}">${renderSafeMarkdown(msg.text || '')}${
            msg.streaming ? '<span class="streaming-cursor"></span>' : ''
          }</div>`;

      const fallbackActionHtml = msg.offerG4EmbedFallback
        ? `<div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
             <button type="button" class="chip-btn cyan" data-action="switch-g4-embed">フルスタジオ埋め込み画面に切り替える</button>
             ${
               normalizeGradioUrl(state.colabUrl)
                 ? `<a class="chip-btn crimson" href="${escapeHtml(
                     buildDarkGradioEmbedUrl(normalizeGradioUrl(state.colabUrl))
                   )}" target="_blank" rel="noopener noreferrer">別タブでG4スタジオを直接開く ↗</a>`
                 : ''
             }
           </div>`
        : '';

      const actionsHtml =
        !msg.streaming && msg.text
          ? `<div class="msg-actions">
               <button type="button" class="msg-action-btn" data-copy-msg="${escapeHtml(msg.id)}">全文コピー</button>
             </div>`
          : '';

      return `
        <article class="msg-row ${isUser ? 'user' : 'assistant'}">
          <div class="msg-meta">
            <span class="msg-role-tag">${roleLabel}</span>
            <span>${timeStr}</span>
          </div>
          <div class="msg-bubble${msg.isError ? ' error-bubble' : ''}">
            ${imagesHtml}
            ${bodyHtml}
            ${fallbackActionHtml}
          </div>
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  container.innerHTML = rowsHtml;

  if (scrollToBottom) {
    requestAnimationFrame(() => {
      el['chat-viewport'].scrollTop = el['chat-viewport'].scrollHeight;
    });
  }
}

function updateStreamingMessageDom(msg) {
  const target = document.getElementById(`msg-body-${msg.id}`);
  if (!target) {
    renderChat(true);
    return;
  }
  target.innerHTML = `${renderSafeMarkdown(msg.text || '')}${
    msg.streaming ? '<span class="streaming-cursor"></span>' : ''
  }`;
  const vp = el['chat-viewport'];
  const nearBottom = vp.scrollHeight - vp.scrollTop - vp.clientHeight < 160;
  if (nearBottom) {
    vp.scrollTop = vp.scrollHeight;
  }
}

/* ==========================================================================
   Mode Switching (A: OpenRouter Free, B: WebGPU Local, C: Owner G4 Direct)
   ========================================================================== */
async function applyActiveModeUI() {
  const mode = state.settings.activeMode;

  ['A', 'B', 'C'].forEach((m) => {
    const tab = el[`tab-mode-${m.toLowerCase()}`];
    const controls = el[`controls-mode-${m.toLowerCase()}`];
    const isSelected = m === mode;
    tab.classList.toggle('active', isSelected);
    tab.setAttribute('aria-selected', String(isSelected));
    controls.classList.toggle('hidden', !isSelected);
  });

  // Toggle between Chat Workspace vs Mode C Full Studio Iframe View
  const isG4Embed = mode === 'C' && state.settings.g4SubView === 'embed';
  el['g4-embed-view'].classList.toggle('hidden', !isG4Embed);
  el['chat-viewport'].classList.toggle('hidden', isG4Embed);
  el['preset-strip-wrap'].classList.toggle('hidden', isG4Embed);
  el['composer-dock'].classList.toggle('hidden', isG4Embed);

  if (mode === 'B') {
    el['select-webgpu-model'].value = state.settings.selectedWebGpuModel;
    await inspectWebGPUOnModeSelect();
  }

  if (mode === 'C') {
    updateModeCControls();
  }

  updateConnectionDot();
  renderChat(false);
}

/* ==========================================================================
   MODE A: OpenRouter Free Models Discovery & SSE Multimodal Streaming
   ========================================================================== */
function computeModelPriority(model) {
  const hay = `${model.id} ${model.name || ''}`.toLowerCase();
  for (let i = 0; i < PRIORITY_KEYWORDS.length; i++) {
    const kw = PRIORITY_KEYWORDS[i];
    if (kw === 'vl') {
      if (/(^|[^a-z])vl([^a-z]|$)|vision/.test(hay)) return i;
    } else if (hay.includes(kw)) {
      return i;
    }
  }
  return 99;
}

function detectVisionCapability(model) {
  const hay = `${model.id} ${model.name || ''}`.toLowerCase();
  if (/(^|[^a-z])vl([^a-z]|$)|vision|gemma-3|gemini/.test(hay)) return true;
  const modalities = model?.architecture?.input_modalities;
  if (Array.isArray(modalities) && modalities.includes('image')) return true;
  if (typeof model?.architecture?.modality === 'string' && model.architecture.modality.includes('image')) {
    return true;
  }
  return false;
}

async function fetchOpenRouterFreeModels(showToastOnDone = false) {
  const select = el['select-openrouter-model'];
  try {
    const res = await fetch(OPENROUTER_MODELS_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    const allModels = Array.isArray(payload?.data) ? payload.data : [];

    // Filter strictly pricing.prompt === "0" as specified
    const freeRaw = allModels.filter((m) => m && m.pricing && m.pricing.prompt === '0');

    const enriched = freeRaw.map((m) => ({
      id: m.id,
      name: m.name || m.id,
      priority: computeModelPriority(m),
      isVision: detectVisionCapability(m),
      contextLength: m.context_length || 0,
    }));

    enriched.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.name.localeCompare(b.name);
    });

    state.freeModels = enriched.length > 0 ? enriched : FALLBACK_FREE_MODELS;
    populateOpenRouterModelDropdown();
    if (showToastOnDone) {
      showToast(`無料モデル ${state.freeModels.length} 件を自動抽出しました`, 'cyan', 2400);
    }
  } catch (err) {
    console.warn('OpenRouter free models fetch fallback:', err);
    if (state.freeModels.length === 0) {
      state.freeModels = FALLBACK_FREE_MODELS.map((m) => ({
        ...m,
        priority: computeModelPriority(m),
      }));
    }
    populateOpenRouterModelDropdown();
    if (showToastOnDone) {
      showToast('モデル一覧の取得に失敗したため標準無料モデルを表示しています', 'crimson');
    }
  }
}

function populateOpenRouterModelDropdown() {
  const select = el['select-openrouter-model'];
  select.innerHTML = '';

  const customId = (state.settings.customOpenRouterModel || '').trim();
  if (customId) {
    const customGroup = document.createElement('optgroup');
    customGroup.label = '✍️ 手入力カスタムモデル';
    const opt = document.createElement('option');
    opt.value = customId;
    opt.textContent = `[カスタム] ${customId}`;
    customGroup.appendChild(opt);
    select.appendChild(customGroup);
  }

  const priorityGroup = document.createElement('optgroup');
  priorityGroup.label = '★ 優先無料モデル (Uncensored / Abliterated / VL / Gemma / Qwen / Llama)';

  const otherGroup = document.createElement('optgroup');
  otherGroup.label = 'その他の無料モデル (pricing.prompt = "0")';

  for (const m of state.freeModels) {
    const opt = document.createElement('option');
    opt.value = m.id;
    const visionTag = m.isVision ? ' [画像対応]' : '';
    opt.textContent = `${m.name}${visionTag} — ${m.id}`;
    if (m.priority < 99) {
      priorityGroup.appendChild(opt);
    } else {
      otherGroup.appendChild(opt);
    }
  }

  if (priorityGroup.children.length > 0) select.appendChild(priorityGroup);
  if (otherGroup.children.length > 0) select.appendChild(otherGroup);

  // Restore saved model or pick top priority free model
  const desired = state.settings.selectedOpenRouterModel;
  const availableValues = Array.from(select.options).map((o) => o.value);
  if (desired && availableValues.includes(desired)) {
    select.value = desired;
  } else if (customId) {
    select.value = customId;
    state.settings.selectedOpenRouterModel = customId;
  } else if (availableValues.length > 0) {
    select.value = availableValues[0];
    state.settings.selectedOpenRouterModel = availableValues[0];
  }
}

async function runModeAStream(thread, assistantMsg) {
  const apiKey = state.openRouterKey.trim();
  const modelId =
    el['select-openrouter-model'].value ||
    state.settings.selectedOpenRouterModel ||
    FALLBACK_FREE_MODELS[0].id;

  assistantMsg.modelLabel = `MODE A · ${modelId.split('/').pop()}`;

  const systemPrompt = getActiveSystemPrompt();
  const apiMessages = [];
  if (systemPrompt) {
    apiMessages.push({ role: 'system', content: systemPrompt });
  }

  // Exclude the trailing empty assistant placeholder message
  const historyMsgs = thread.messages.filter((m) => m.id !== assistantMsg.id && !m.isError);
  for (const m of historyMsgs) {
    if (m.role === 'user' && Array.isArray(m.images) && m.images.length > 0) {
      const contentParts = [];
      contentParts.push({
        type: 'text',
        text: m.text && m.text.trim() ? m.text : '添付された画像を詳細に解析してください。',
      });
      for (const dataUrl of m.images) {
        contentParts.push({
          type: 'image_url',
          image_url: { url: dataUrl },
        });
      }
      apiMessages.push({ role: 'user', content: contentParts });
    } else {
      apiMessages.push({ role: m.role, content: m.text || '' });
    }
  }

  state.abortController = new AbortController();

  const res = await fetch(OPENROUTER_CHAT_URL, {
    method: 'POST',
    signal: state.abortController.signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'ZERO // STUDIO',
    },
    body: JSON.stringify({
      model: modelId,
      messages: apiMessages,
      stream: true,
      temperature: Number(state.settings.temperature) || 0.7,
    }),
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      detail = errJson?.error?.message || JSON.stringify(errJson);
    } catch {
      detail = await res.text().catch(() => detail);
    }
    throw new Error(`OpenRouter エラー (${res.status}): ${detail}`);
  }

  if (!res.body) {
    throw new Error('ストリーミング応答ボディを取得できませんでした。');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith(':')) continue;
      if (!line.startsWith('data:')) continue;

      const dataStr = line.slice(5).trim();
      if (dataStr === '[DONE]') return;

      let parsed;
      try {
        parsed = JSON.parse(dataStr);
      } catch {
        continue;
      }

      if (parsed?.error) {
        throw new Error(parsed.error.message || 'ストリーム中にAPIエラーが発生しました');
      }

      const delta = parsed?.choices?.[0]?.delta;
      if (delta?.content) {
        assistantMsg.text += delta.content;
        updateStreamingMessageDom(assistantMsg);
      }
    }
  }
}

/* ==========================================================================
   MODE B: On-Device Local AI (WebGPU / Dynamic Import @mlc-ai/web-llm)
   ========================================================================== */
async function inspectWebGPUOnModeSelect() {
  const banner = el['webgpu-unsupported-banner'];
  const loadBtn = el['btn-load-webgpu'];

  if (!('gpu' in navigator) || !navigator.gpu) {
    state.webGpuSupported = false;
    banner.classList.remove('hidden');
    el['webgpu-unsupported-msg'].textContent =
      'このブラウザはWebGPU非対応のため、モードA（無料クラウドAI）をご利用ください';
    loadBtn.disabled = true;
    loadBtn.style.opacity = '0.45';
    updateConnectionDot();
    return false;
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      throw new Error('No WebGPU adapter available');
    }
    state.webGpuSupported = true;
    banner.classList.add('hidden');
    loadBtn.disabled = false;
    loadBtn.style.opacity = '1';
    updateWebGpuButtonState();
    updateConnectionDot();
    return true;
  } catch {
    state.webGpuSupported = false;
    banner.classList.remove('hidden');
    el['webgpu-unsupported-msg'].textContent =
      'このブラウザはWebGPU非対応のため、モードA（無料クラウドAI）をご利用ください';
    loadBtn.disabled = true;
    loadBtn.style.opacity = '0.45';
    updateConnectionDot();
    return false;
  }
}

function updateWebGpuButtonState() {
  const desiredModel = el['select-webgpu-model'].value;
  if (state.isWebGpuLoading) {
    el['webgpu-btn-label'].textContent = 'ダウンロード・初期化中...';
    el['btn-load-webgpu'].disabled = true;
  } else if (state.webllmEngine && state.loadedWebGpuModelId === desiredModel) {
    el['webgpu-btn-label'].textContent = 'ロード完了（推論可能）';
    el['btn-load-webgpu'].disabled = false;
  } else {
    el['webgpu-btn-label'].textContent = 'モデルを端末にロード';
    el['btn-load-webgpu'].disabled = state.webGpuSupported === false;
  }
}

async function ensureWebGpuEngineLoaded() {
  const supported = await inspectWebGPUOnModeSelect();
  if (!supported) {
    throw new Error('このブラウザはWebGPU非対応のため、モードA（無料クラウドAI）をご利用ください');
  }

  const targetModel = el['select-webgpu-model'].value;
  state.settings.selectedWebGpuModel = targetModel;
  persistSettings();

  if (state.webllmEngine && state.loadedWebGpuModelId === targetModel) {
    return state.webllmEngine;
  }

  if (state.isWebGpuLoading) {
    throw new Error('現在WebGPUモデルをロード中です。完了までお待ちください。');
  }

  state.isWebGpuLoading = true;
  updateWebGpuButtonState();
  el['webgpu-progress-wrap'].classList.remove('hidden');
  el['webgpu-progress-text'].textContent = 'CDNから WebLLM モジュールを動的インポート中...';
  el['webgpu-progress-pct'].textContent = '0%';
  el['webgpu-progress-fill'].style.width = '2%';

  try {
    // Dynamic import strictly when Mode B is used
    if (!state.webllmModule) {
      state.webllmModule = await import(WEBLLM_CDN_URL);
    }

    const { CreateMLCEngine } = state.webllmModule;
    if (typeof CreateMLCEngine !== 'function') {
      throw new Error('WebLLM CreateMLCEngine の読み込みに失敗しました。');
    }

    if (state.webllmEngine && typeof state.webllmEngine.unload === 'function') {
      await state.webllmEngine.unload().catch(() => {});
      state.webllmEngine = null;
    }

    const engine = await CreateMLCEngine(targetModel, {
      initProgressCallback: (report) => {
        let pct = typeof report?.progress === 'number' ? Math.round(report.progress * 100) : 0;
        if (pct === 0 && typeof report?.text === 'string') {
          const m = report.text.match(/\[(\d+)\/(\d+)\]/);
          if (m && Number(m[2]) > 0) {
            pct = Math.round((Number(m[1]) / Number(m[2])) * 100);
          }
        }
        pct = Math.max(0, Math.min(100, pct));
        el['webgpu-progress-text'].textContent = report?.text || 'モデル重みを展開中...';
        el['webgpu-progress-pct'].textContent = `${pct}%`;
        el['webgpu-progress-fill'].style.width = `${pct}%`;
      },
    });

    state.webllmEngine = engine;
    state.loadedWebGpuModelId = targetModel;
    el['webgpu-progress-text'].textContent = `準備完了: ${targetModel}`;
    el['webgpu-progress-pct'].textContent = '100%';
    el['webgpu-progress-fill'].style.width = '100%';
    showToast(`端末内WebGPUモデル (${targetModel}) の準備が完了しました`, 'cyan');
    return engine;
  } finally {
    state.isWebGpuLoading = false;
    updateWebGpuButtonState();
    updateConnectionDot();
  }
}

async function runModeBWebGpuStream(thread, assistantMsg) {
  if (thread.messages.some((m) => m.id !== assistantMsg.id && m.images?.length > 0)) {
    showToast('軽量WebGPUモデルはテキスト専用です（画像解析はモードAまたはモードCをご利用ください）', 'crimson', 3800);
  }

  const engine = await ensureWebGpuEngineLoaded();
  const modelShort = (state.loadedWebGpuModelId || 'WebGPU').replace('-q4f16_1-MLC', '');
  assistantMsg.modelLabel = `MODE B · ${modelShort}`;

  const systemPrompt = getActiveSystemPrompt();
  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  for (const m of thread.messages) {
    if (m.id === assistantMsg.id || m.isError) continue;
    messages.push({ role: m.role, content: m.text || '' });
  }

  let aborted = false;
  state.abortController = {
    abort() {
      aborted = true;
      if (engine && typeof engine.interruptGenerate === 'function') {
        engine.interruptGenerate();
      }
    },
  };

  const chunks = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: Number(state.settings.temperature) || 0.7,
  });

  for await (const chunk of chunks) {
    if (aborted) break;
    const token = chunk?.choices?.[0]?.delta?.content || '';
    if (token) {
      assistantMsg.text += token;
      updateStreamingMessageDom(assistantMsg);
    }
  }
}

/* ==========================================================================
   MODE C: Owner G4 (96GB) Studio Direct (Dark Iframe & @gradio/client API)
   ========================================================================== */
function updateModeCControls() {
  const isEmbed = state.settings.g4SubView === 'embed';
  el['btn-g4-view-embed'].classList.toggle('active', isEmbed);
  el['btn-g4-view-chat'].classList.toggle('active', !isEmbed);

  const cleanUrl = normalizeGradioUrl(state.colabUrl);
  const darkUrl = buildDarkGradioEmbedUrl(cleanUrl);

  if (cleanUrl) {
    el['link-g4-external-top'].href = darkUrl;
    el['link-g4-external-top'].classList.remove('hidden');
    el['link-g4-external-embed'].href = darkUrl;
    el['link-g4-external-embed'].classList.remove('hidden');
    el['g4-url-indicator'].textContent = `接続先: ${darkUrl}`;
    el['g4-empty-state'].classList.add('hidden');
    el['g4-iframe'].classList.remove('hidden');
    if (el['g4-iframe'].dataset.loadedSrc !== darkUrl) {
      el['g4-iframe'].src = darkUrl;
      el['g4-iframe'].dataset.loadedSrc = darkUrl;
    }
  } else {
    el['link-g4-external-top'].classList.add('hidden');
    el['link-g4-external-embed'].classList.add('hidden');
    el['g4-url-indicator'].textContent = 'Colab Gradio URL 未設定（設定から登録してください）';
    el['g4-empty-state'].classList.remove('hidden');
    el['g4-iframe'].classList.add('hidden');
    el['g4-iframe'].src = 'about:blank';
    el['g4-iframe'].dataset.loadedSrc = '';
  }

  el['g4-api-endpoint-row'].classList.toggle('hidden', isEmbed || !cleanUrl);
  if (!isEmbed && cleanUrl && state.gradioConnectedUrl !== cleanUrl) {
    connectGradioApiQuietly(cleanUrl);
  }
}

function scoreGradioEndpoint(name, info) {
  const lower = String(name).toLowerCase();
  const params = Array.isArray(info?.parameters) ? info.parameters : [];
  let score = 0;
  if (lower === '/chat' || lower === '/respond') score += 50;
  else if (lower.includes('chat')) score += 40;
  else if (lower.includes('predict') || lower.includes('generate') || lower.includes('submit')) score += 25;

  const hasTextParam = params.some((p) => {
    const t = `${p?.type || ''} ${p?.python_type?.type || ''} ${p?.component || ''}`.toLowerCase();
    return t.includes('str') || t.includes('text') || t.includes('multimodal') || t.includes('chat');
  });
  if (hasTextParam) score += 15;
  if (params.length >= 1 && params.length <= 4) score += 5;
  return score;
}

async function ensureGradioClientConnected(cleanUrl) {
  if (state.gradioClient && state.gradioConnectedUrl === cleanUrl && state.gradioEndpoints.length > 0) {
    return state.gradioClient;
  }

  if (!state.gradioClientModule) {
    state.gradioClientModule = await import(GRADIO_CLIENT_CDN_URL);
  }
  const { Client } = state.gradioClientModule;
  if (!Client || typeof Client.connect !== 'function') {
    throw new Error('@gradio/client の初期化に失敗しました。');
  }

  const client = await Client.connect(cleanUrl);
  const apiInfo = await client.view_api();

  const discovered = [];
  const named = apiInfo?.named_endpoints || {};
  for (const [epName, epInfo] of Object.entries(named)) {
    discovered.push({
      key: epName,
      info: epInfo,
      score: scoreGradioEndpoint(epName, epInfo),
    });
  }
  const unnamed = apiInfo?.unnamed_endpoints || {};
  for (const [fnIdx, epInfo] of Object.entries(unnamed)) {
    discovered.push({
      key: Number(fnIdx),
      info: epInfo,
      score: scoreGradioEndpoint(`fn_${fnIdx}`, epInfo) - 5,
    });
  }

  discovered.sort((a, b) => b.score - a.score);

  state.gradioClient = client;
  state.gradioConnectedUrl = cleanUrl;
  state.gradioApiInfo = apiInfo;
  state.gradioEndpoints = discovered;

  // Populate endpoint selector
  const select = el['select-g4-endpoint'];
  select.innerHTML = '';
  if (discovered.length === 0) {
    const opt = document.createElement('option');
    opt.value = '/chat';
    opt.textContent = '/chat (既定エンドポイント)';
    select.appendChild(opt);
  } else {
    for (const ep of discovered) {
      const opt = document.createElement('option');
      opt.value = String(ep.key);
      const paramNames = (ep.info?.parameters || [])
        .map((p) => p.parameter_name || p.label || 'arg')
        .join(', ');
      opt.textContent = `自動検出: ${ep.key} (${paramNames || '引数なし'})`;
      select.appendChild(opt);
    }
  }

  return client;
}

async function connectGradioApiQuietly(cleanUrl) {
  try {
    await ensureGradioClientConnected(cleanUrl);
    showToast(`G4 Gradio API (${state.gradioEndpoints[0]?.key ?? 'connected'}) を検出しました`, 'cyan', 2400);
  } catch (err) {
    console.warn('Gradio background discovery notice:', err);
  }
}

function buildGradioPredictArgs(epInfo, userText, thread, assistantMsgId) {
  const params = Array.isArray(epInfo?.parameters) ? epInfo.parameters : [];
  const systemPrompt = getActiveSystemPrompt();
  const composedPrompt = systemPrompt ? `[System Instruction]\n${systemPrompt}\n\n[User]\n${userText}` : userText;

  if (params.length === 0) {
    return [composedPrompt];
  }

  // Build prior history pairs for Gradio ChatInterface compatibility
  const prior = thread.messages.filter((m) => m.id !== assistantMsgId && !m.isError);
  const historyPairs = [];
  for (let i = 0; i < prior.length - 1; i++) {
    if (prior[i].role === 'user' && prior[i + 1]?.role === 'assistant') {
      historyPairs.push([prior[i].text || '', prior[i + 1].text || '']);
    }
  }

  let consumedMessage = false;
  return params.map((p, index) => {
    const pName = String(p.parameter_name || p.label || '').toLowerCase();
    const pComp = String(p.component || '').toLowerCase();
    const pType = String(p?.python_type?.type || p?.type || '').toLowerCase();

    if (!consumedMessage && (index === 0 || pName.includes('msg') || pName.includes('message') || pName.includes('prompt') || pName.includes('input') || pName.includes('text'))) {
      consumedMessage = true;
      if (pComp.includes('multimodal')) {
        return { text: userText, files: [] };
      }
      // If there's a dedicated system_prompt parameter, pass clean userText here
      const hasDedicatedSys = params.some((sp) =>
        String(sp.parameter_name || sp.label || '').toLowerCase().includes('system')
      );
      return hasDedicatedSys ? userText : composedPrompt;
    }

    if (pName.includes('system')) {
      return systemPrompt || '';
    }

    if (pName.includes('history') || pComp.includes('chatbot') || pType.includes('list')) {
      if (p.parameter_has_default) return p.parameter_default;
      return historyPairs;
    }

    if (pName.includes('temp')) {
      return Number(state.settings.temperature) || 0.7;
    }

    if (p.parameter_has_default) {
      return p.parameter_default;
    }

    if (pType.includes('number') || pType.includes('float') || pType.includes('int')) {
      return 1;
    }
    if (pType.includes('bool')) {
      return false;
    }
    return '';
  });
}

function extractGradioOutputText(data) {
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) {
    for (const item of data) {
      if (typeof item === 'string' && item.trim()) return item;
      // Gradio Chatbot history output [[user, bot], ...] or [{role, content}, ...]
      if (Array.isArray(item) && item.length > 0) {
        const last = item[item.length - 1];
        if (Array.isArray(last) && typeof last[1] === 'string') return last[1];
        if (last && typeof last === 'object' && typeof last.content === 'string') return last.content;
      }
      if (item && typeof item === 'object' && typeof item.text === 'string') return item.text;
    }
    return JSON.stringify(data, null, 2);
  }
  if (data && typeof data === 'object') {
    if (typeof data.text === 'string') return data.text;
    if (typeof data.value === 'string') return data.value;
    return JSON.stringify(data, null, 2);
  }
  return String(data ?? '');
}

async function runModeCGradioChat(thread, userMsg, assistantMsg) {
  const cleanUrl = normalizeGradioUrl(state.colabUrl);
  if (!cleanUrl) {
    openModal('settings-modal');
    throw new Error('Colab Gradio URL（https://xxxx.gradio.live）が未設定です。設定画面から入力してください。');
  }

  try {
    const client = await ensureGradioClientConnected(cleanUrl);
    const selectedRaw = el['select-g4-endpoint'].value;
    let endpointEntry = state.gradioEndpoints.find((e) => String(e.key) === selectedRaw) || state.gradioEndpoints[0];

    const endpointKey = endpointEntry ? endpointEntry.key : '/chat';
    assistantMsg.modelLabel = `MODE C · G4 (${endpointKey})`;

    const args = buildGradioPredictArgs(
      endpointEntry?.info,
      userMsg.text || '解析を実行してください',
      thread,
      assistantMsg.id
    );

    const result = await client.predict(endpointKey, args);
    const replyText = extractGradioOutputText(result?.data);
    assistantMsg.text = replyText || '（G4スタジオから空の応答が返されました）';
    updateStreamingMessageDom(assistantMsg);
  } catch (err) {
    assistantMsg.isError = true;
    assistantMsg.offerG4EmbedFallback = true;
    assistantMsg.modelLabel = 'MODE C · G4 接続案内';
    assistantMsg.text = `**G4 APIチャット直接通信に失敗しました**\n\n詳細: \`${
      err?.message || String(err)
    }\`\n\nColab側のGradio構成が独自UI（動画・画像生成専用Blocks等）であるか、モバイルブラウザのCORS/トンネル認証制限が有効な場合は、下のボタンから **「フルスタジオ埋め込み画面」** へワンタップで切り替えてそのまま操作できます。`;
    updateStreamingMessageDom(assistantMsg);
  }
}

/* ==========================================================================
   Image Attachment & Base64 Data URL Conversion (Smartphone Camera Safe)
   ========================================================================== */
function fileToOptimizedDataUrl(file, maxDim = 1600, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result);
      // Keep small images (< 700KB) untouched
      if (file.size < 700 * 1024) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim) {
          resolve(rawDataUrl);
          return;
        }
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function renderAttachmentPreviews() {
  const strip = el['attachment-strip'];
  if (state.pendingImages.length === 0) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    return;
  }
  strip.classList.remove('hidden');
  strip.innerHTML = state.pendingImages
    .map(
      (src, idx) => `
      <div class="attachment-thumb">
        <img src="${escapeHtml(src)}" alt="添付プレビュー ${idx + 1}" />
        <button type="button" class="attachment-remove" data-remove-attachment="${idx}" aria-label="添付画像を削除">×</button>
      </div>
    `
    )
    .join('');
}

async function handleImageFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
  if (files.length === 0) return;

  for (const file of files.slice(0, 4)) {
    try {
      const dataUrl = await fileToOptimizedDataUrl(file);
      state.pendingImages.push(dataUrl);
    } catch (err) {
      showToast(err.message || '画像変換エラー', 'crimson');
    }
  }
  renderAttachmentPreviews();
}

/* ==========================================================================
   Unified Send / Streaming Controller
   ========================================================================== */
function setGeneratingState(generating) {
  state.isGenerating = generating;
  el['btn-send-msg'].classList.toggle('hidden', generating);
  el['btn-stop-stream'].classList.toggle('hidden', !generating);
  el['btn-send-msg'].disabled = generating;
}

async function handleSendMessage() {
  if (state.isGenerating) return;

  const text = el['composer-textarea'].value.trim();
  const images = [...state.pendingImages];
  if (!text && images.length === 0) return;

  const mode = state.settings.activeMode;

  // Pre-flight checks per mode
  if (mode === 'A' && !state.openRouterKey.trim()) {
    openModal('guide-modal');
    showToast('無料のOpenRouter APIキーを入力してください（30秒で取得可能）', 'crimson', 3600);
    return;
  }

  if (mode === 'B' && state.webGpuSupported === false) {
    showToast('このブラウザはWebGPU非対応のため、モードA（無料クラウドAI）をご利用ください', 'crimson', 3800);
    return;
  }

  if (mode === 'C' && !normalizeGradioUrl(state.colabUrl)) {
    openModal('settings-modal');
    showToast('設定画面に Colab Gradio URL（https://xxxx.gradio.live）を入力してください', 'crimson', 3600);
    return;
  }

  const thread = getActiveThread();
  thread.mode = mode;

  const userMsg = {
    id: uid(),
    role: 'user',
    text,
    images,
    createdAt: Date.now(),
  };

  const assistantMsg = {
    id: uid(),
    role: 'assistant',
    text: '',
    modelLabel: `MODE ${mode}`,
    createdAt: Date.now(),
    streaming: true,
    isError: false,
  };

  if (thread.messages.length === 0) {
    const baseTitle = text || '画像解析スレッド';
    thread.title = baseTitle.slice(0, 28) + (baseTitle.length > 28 ? '…' : '');
  }

  thread.messages.push(userMsg, assistantMsg);
  thread.updatedAt = Date.now();

  // Reset composer
  el['composer-textarea'].value = '';
  autoResizeTextarea();
  state.pendingImages = [];
  renderAttachmentPreviews();

  persistThreads();
  renderThreadDrawer();
  renderChat(true);
  setGeneratingState(true);

  try {
    if (mode === 'A') {
      await runModeAStream(thread, assistantMsg);
    } else if (mode === 'B') {
      await runModeBWebGpuStream(thread, assistantMsg);
    } else if (mode === 'C') {
      await runModeCGradioChat(thread, userMsg, assistantMsg);
    }

    if (!assistantMsg.text && !assistantMsg.isError) {
      assistantMsg.text = '（応答が空、または中断されました）';
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      assistantMsg.text += '\n\n`[生成を停止しました]`';
    } else {
      assistantMsg.isError = true;
      assistantMsg.text = `**通信・推論エラー**\n\n${err?.message || String(err)}`;
    }
  } finally {
    assistantMsg.streaming = false;
    state.abortController = null;
    thread.updatedAt = Date.now();
    setGeneratingState(false);
    persistThreads();
    renderThreadDrawer();
    renderChat(false);
  }
}

/* ==========================================================================
   Zero-Log Audit Panel & 1-Tap Panic Wipe
   ========================================================================== */
function formatByteSize(bytes) {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderAuditModal() {
  let totalBytes = 0;
  const buckets = [
    { key: STORAGE_KEYS.THREADS, label: '会話スレッド履歴 (zs_v1_threads)', bytes: 0 },
    { key: STORAGE_KEYS.OPENROUTER_KEY, label: 'OpenRouter APIキー (端末内のみ)', bytes: 0 },
    { key: STORAGE_KEYS.COLAB_URL, label: 'オーナー Colab G4 URL (端末内のみ)', bytes: 0 },
    { key: STORAGE_KEYS.CUSTOM_PROMPTS, label: 'カスタムシステムプロンプト', bytes: 0 },
    { key: STORAGE_KEYS.SETTINGS, label: 'UI・モード設定', bytes: 0 },
  ];

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k) continue;
    const v = localStorage.getItem(k) || '';
    const size = new Blob([k + v]).size;
    totalBytes += size;
    const bucket = buckets.find((b) => b.key === k);
    if (bucket) bucket.bytes = size;
  }

  el['audit-total-bytes'].textContent = formatByteSize(totalBytes);
  const pct = Math.min(100, ((totalBytes / (5 * 1024 * 1024)) * 100)).toFixed(1);
  el['audit-quota-pct'].textContent = `${pct}% / 5MB目安`;

  el['audit-storage-breakdown'].innerHTML = buckets
    .map(
      (b) => `
      <div class="domain-row">
        <span>${escapeHtml(b.label)}</span>
        <span class="domain-badge ${b.bytes === 0 ? 'zero' : 'direct'}">${formatByteSize(b.bytes)}</span>
      </div>
    `
    )
    .join('');

  // Declared + Live Observed Network Domains (PerformanceResourceTiming)
  const observedHosts = new Set();
  if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
    for (const entry of performance.getEntriesByType('resource')) {
      try {
        const u = new URL(entry.name);
        if (u.origin !== window.location.origin && (u.protocol === 'https:' || u.protocol === 'http:')) {
          observedHosts.add(u.host);
        }
      } catch {
        // ignore data: or blob:
      }
    }
  }

  const cleanColab = normalizeGradioUrl(state.colabUrl);
  let colabHost = '（未設定 — 設定時のみ *.gradio.live へ直結）';
  if (cleanColab) {
    try {
      colabHost = new URL(cleanColab).host;
    } catch {
      colabHost = cleanColab;
    }
  }

  const declared = [
    { host: 'openrouter.ai', role: 'モードA: 無料モデル一覧＆SSE推論 (直接通信)' },
    { host: 'esm.run / huggingface.co', role: 'モードB選択時のみ: WebLLM＆モデル重み取得' },
    { host: `esm.sh / ${colabHost}`, role: 'モードC選択時のみ: G4 Gradio直結' },
    { host: 'Google Analytics / 運営DB', role: '完全ゼロ（組み込みなし）', isZero: true },
  ];

  const observedHtml =
    observedHosts.size > 0
      ? Array.from(observedHosts)
          .map(
            (h) => `
            <div class="domain-row">
              <span>[実測通信済] ${escapeHtml(h)}</span>
              <span class="domain-badge direct">DIRECT TLS</span>
            </div>`
          )
          .join('')
      : `<div class="domain-row">
           <span>[実測外部通信] 現時点で外部ドメイン通信なし</span>
           <span class="domain-badge zero">0 REQUESTS</span>
         </div>`;

  el['audit-domain-list'].innerHTML =
    declared
      .map(
        (d) => `
        <div class="domain-row">
          <div>
            <div style="font-weight:700; color:var(--text-primary);">${escapeHtml(d.host)}</div>
            <div style="font-size:11px; color:var(--text-muted); font-family:var(--font-sans);">${escapeHtml(d.role)}</div>
          </div>
          <span class="domain-badge ${d.isZero ? 'zero' : 'direct'}">${d.isZero ? 'NONE' : 'CLIENT ONLY'}</span>
        </div>
      `
      )
      .join('') + observedHtml;
}

function exportThreadsAsJson() {
  const payload = {
    app: 'ZERO // STUDIO',
    architecture: 'ZERO-LOG (Client-Side Export, Credentials Excluded)',
    exportedAt: new Date().toISOString(),
    customPrompts: state.customPrompts,
    threads: state.threads,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zero-studio-history-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('全スレッド履歴をJSONダウンロードしました（APIキー除外）', 'cyan');
}

async function executePanicWipe() {
  if (state.abortController) {
    try {
      state.abortController.abort();
    } catch {
      // ignore
    }
  }

  // 1. Wipe localStorage & sessionStorage immediately
  try {
    localStorage.clear();
  } catch {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  }
  try {
    sessionStorage.clear();
  } catch {
    // ignore
  }

  // 2. Wipe WebLLM CacheStorage if Mode B downloaded weights
  if ('caches' in window) {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.toLowerCase().includes('webllm') || k.toLowerCase().includes('mlc'))
          .map((k) => caches.delete(k))
      );
    } catch {
      // ignore
    }
  }

  // 3. Reset all in-memory state & unload engines
  if (state.webllmEngine && typeof state.webllmEngine.unload === 'function') {
    await state.webllmEngine.unload().catch(() => {});
  }
  state.openRouterKey = '';
  state.colabUrl = '';
  state.customPrompts = {};
  state.pendingImages = [];
  state.webllmEngine = null;
  state.loadedWebGpuModelId = null;
  state.gradioClient = null;
  state.gradioConnectedUrl = null;
  state.gradioEndpoints = [];
  state.settings = {
    activeMode: 'A',
    selectedOpenRouterModel: state.freeModels[0]?.id || '',
    customOpenRouterModel: '',
    selectedWebGpuModel: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    g4SubView: 'embed',
    selectedG4Endpoint: 'auto',
    activePresetId: 'anatomy',
    temperature: 0.7,
  };

  // Clear form inputs & iframe immediately
  el['input-openrouter-key'].value = '';
  el['input-guide-api-key'].value = '';
  el['input-colab-url'].value = '';
  el['input-custom-model'].value = '';
  el['composer-textarea'].value = '';
  el['g4-iframe'].src = 'about:blank';
  el['g4-iframe'].dataset.loadedSrc = '';

  const freshThread = createThreadObject();
  state.threads = [freshThread];
  state.activeThreadId = freshThread.id;
  // Intentionally leave localStorage completely empty (0 B) right after Panic Wipe until user creates new data
  try {
    localStorage.clear();
  } catch {
    // ignore
  }

  renderAttachmentPreviews();
  renderPresets();
  populateOpenRouterModelDropdown();
  renderThreadDrawer();
  await applyActiveModeUI();
  renderAuditModal();
  closeModal('audit-modal');
  showToast('PANIC WIPE 完了：全会話履歴・APIキー・URLを端末から完全消去しました', 'crimson', 4200);
}

/* ==========================================================================
   Drawer, Modals & Event Wiring
   ========================================================================== */
function openDrawer() {
  el['thread-drawer'].classList.add('open');
  el['drawer-backdrop'].classList.add('open');
}

function closeDrawer() {
  el['thread-drawer'].classList.remove('open');
  el['drawer-backdrop'].classList.remove('open');
}

function openModal(modalId) {
  if (modalId === 'settings-modal') {
    el['input-openrouter-key'].value = state.openRouterKey;
    el['input-colab-url'].value = state.colabUrl;
    el['input-temperature'].value = String(state.settings.temperature ?? 0.7);
    el['label-temperature-val'].textContent = Number(state.settings.temperature ?? 0.7).toFixed(1);
  } else if (modalId === 'guide-modal') {
    el['input-guide-api-key'].value = state.openRouterKey;
  } else if (modalId === 'prompt-modal') {
    el['select-modal-preset'].value = state.settings.activePresetId;
    syncPromptModalTextarea(state.settings.activePresetId);
  } else if (modalId === 'audit-modal') {
    renderAuditModal();
  }
  el[modalId].classList.remove('hidden');
}

function closeModal(modalId) {
  el[modalId].classList.add('hidden');
}

function syncPromptModalTextarea(presetId) {
  const custom = state.customPrompts[presetId];
  el['textarea-system-prompt'].value =
    typeof custom === 'string' && custom.trim() !== '' ? custom : getPresetById(presetId).defaultPrompt;
}

function autoResizeTextarea() {
  const ta = el['composer-textarea'];
  ta.style.height = 'auto';
  ta.style.height = `${Math.min(ta.scrollHeight, 140)}px`;
}

function bindEvents() {
  // Drawer
  el['btn-open-drawer'].addEventListener('click', openDrawer);
  el['btn-close-drawer'].addEventListener('click', closeDrawer);
  el['drawer-backdrop'].addEventListener('click', closeDrawer);

  el['btn-new-thread'].addEventListener('click', () => {
    const t = createThreadObject();
    state.threads.unshift(t);
    state.activeThreadId = t.id;
    persistThreads();
    renderThreadDrawer();
    renderChat(true);
    closeDrawer();
    if (state.settings.activeMode === 'C' && state.settings.g4SubView === 'embed') {
      state.settings.g4SubView = 'chat';
      persistSettings();
      applyActiveModeUI();
    }
  });

  el['btn-drawer-export'].addEventListener('click', exportThreadsAsJson);
  el['btn-drawer-audit'].addEventListener('click', () => {
    closeDrawer();
    openModal('audit-modal');
  });

  // Top Header Modals
  el['btn-header-zerolog'].addEventListener('click', () => openModal('audit-modal'));
  el['btn-open-audit'].addEventListener('click', () => openModal('audit-modal'));
  el['btn-open-settings'].addEventListener('click', () => openModal('settings-modal'));

  // Close Modal Buttons & Backdrop Click
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
  });
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.add('hidden');
    });
  });

  // Mode Tabs (A / B / C)
  ['a', 'b', 'c'].forEach((letter) => {
    el[`tab-mode-${letter}`].addEventListener('click', async () => {
      state.settings.activeMode = letter.toUpperCase();
      persistSettings();
      await applyActiveModeUI();
    });
  });

  // Mode A Controls
  el['select-openrouter-model'].addEventListener('change', (e) => {
    state.settings.selectedOpenRouterModel = e.target.value;
    persistSettings();
  });

  el['btn-toggle-custom-model'].addEventListener('click', () => {
    el['custom-model-row'].classList.toggle('hidden');
    if (!el['custom-model-row'].classList.contains('hidden')) {
      el['input-custom-model'].value = state.settings.customOpenRouterModel || '';
      el['input-custom-model'].focus();
    }
  });

  el['btn-apply-custom-model'].addEventListener('click', () => {
    const val = el['input-custom-model'].value.trim();
    state.settings.customOpenRouterModel = val;
    if (val) {
      state.settings.selectedOpenRouterModel = val;
    }
    persistSettings();
    populateOpenRouterModelDropdown();
    el['custom-model-row'].classList.add('hidden');
    showToast(val ? `カスタムモデル ${val} を設定しました` : 'カスタムモデルを解除しました', 'cyan');
  });

  el['btn-refresh-models'].addEventListener('click', () => fetchOpenRouterFreeModels(true));
  el['btn-open-guide'].addEventListener('click', () => openModal('guide-modal'));

  // Mode B Controls
  el['select-webgpu-model'].addEventListener('change', (e) => {
    state.settings.selectedWebGpuModel = e.target.value;
    persistSettings();
    updateWebGpuButtonState();
  });

  el['btn-load-webgpu'].addEventListener('click', async () => {
    try {
      await ensureWebGpuEngineLoaded();
    } catch (err) {
      showToast(err.message || 'WebGPUロードエラー', 'crimson', 4000);
    }
  });

  el['btn-fallback-mode-a'].addEventListener('click', async () => {
    state.settings.activeMode = 'A';
    persistSettings();
    await applyActiveModeUI();
  });

  // Mode C Controls
  el['btn-g4-view-embed'].addEventListener('click', async () => {
    state.settings.g4SubView = 'embed';
    persistSettings();
    await applyActiveModeUI();
  });

  el['btn-g4-view-chat'].addEventListener('click', async () => {
    state.settings.g4SubView = 'chat';
    persistSettings();
    await applyActiveModeUI();
  });

  el['btn-g4-config-url'].addEventListener('click', () => openModal('settings-modal'));
  el['btn-g4-empty-open-settings'].addEventListener('click', () => openModal('settings-modal'));

  el['btn-g4-reload-iframe'].addEventListener('click', () => {
    const clean = normalizeGradioUrl(state.colabUrl);
    if (!clean) {
      openModal('settings-modal');
      return;
    }
    const darkUrl = buildDarkGradioEmbedUrl(clean);
    el['g4-iframe'].src = 'about:blank';
    setTimeout(() => {
      el['g4-iframe'].src = darkUrl;
      el['g4-iframe'].dataset.loadedSrc = darkUrl;
    }, 60);
    showToast('G4スタジオ画面を再読込しました', 'cyan', 2000);
  });

  // Settings Modal Actions
  el['btn-toggle-key-vis'].addEventListener('click', () => {
    const inp = el['input-openrouter-key'];
    const isPw = inp.type === 'password';
    inp.type = isPw ? 'text' : 'password';
    el['btn-toggle-key-vis'].textContent = isPw ? '隠す' : '表示';
  });

  el['btn-settings-to-guide'].addEventListener('click', () => {
    closeModal('settings-modal');
    openModal('guide-modal');
  });

  el['input-temperature'].addEventListener('input', (e) => {
    el['label-temperature-val'].textContent = Number(e.target.value).toFixed(1);
  });

  el['btn-save-settings'].addEventListener('click', async () => {
    const newKey = el['input-openrouter-key'].value.trim();
    const rawColab = el['input-colab-url'].value.trim();

    if (rawColab && !normalizeGradioUrl(rawColab)) {
      showToast('Colab URLは https://xxxx.gradio.live 形式で入力してください', 'crimson');
      return;
    }

    state.openRouterKey = newKey;
    state.colabUrl = rawColab ? normalizeGradioUrl(rawColab) : '';
    state.settings.temperature = Number(el['input-temperature'].value) || 0.7;

    if (state.openRouterKey) {
      safeSetLocalStorage(STORAGE_KEYS.OPENROUTER_KEY, state.openRouterKey);
    } else {
      localStorage.removeItem(STORAGE_KEYS.OPENROUTER_KEY);
    }

    if (state.colabUrl) {
      safeSetLocalStorage(STORAGE_KEYS.COLAB_URL, state.colabUrl);
    } else {
      localStorage.removeItem(STORAGE_KEYS.COLAB_URL);
    }

    persistSettings();
    closeModal('settings-modal');
    await applyActiveModeUI();
    showToast('接続設定をブラウザ（localStorage）に保存しました', 'cyan');
  });

  // 30-Second Guide Modal Save Key
  el['btn-save-guide-key'].addEventListener('click', () => {
    const val = el['input-guide-api-key'].value.trim();
    if (!val) {
      showToast('OpenRouter APIキーを貼り付けてください', 'crimson');
      return;
    }
    state.openRouterKey = val;
    safeSetLocalStorage(STORAGE_KEYS.OPENROUTER_KEY, val);
    updateConnectionDot();
    closeModal('guide-modal');
    renderChat(false);
    showToast('OpenRouter APIキーを保存しました。無料クラウドAIを利用できます。', 'cyan');
  });

  // System Prompt Modal
  el['btn-edit-prompt'].addEventListener('click', () => openModal('prompt-modal'));

  el['select-modal-preset'].addEventListener('change', (e) => {
    syncPromptModalTextarea(e.target.value);
  });

  el['btn-reset-preset-prompt'].addEventListener('click', () => {
    const targetId = el['select-modal-preset'].value;
    delete state.customPrompts[targetId];
    safeSetLocalStorage(STORAGE_KEYS.CUSTOM_PROMPTS, JSON.stringify(state.customPrompts));
    el['textarea-system-prompt'].value = getPresetById(targetId).defaultPrompt;
    renderPresets();
    showToast('システムプロンプトを初期値に戻しました', 'cyan', 2000);
  });

  el['btn-save-prompt'].addEventListener('click', () => {
    const targetId = el['select-modal-preset'].value;
    const edited = el['textarea-system-prompt'].value.trim();
    const defaultVal = getPresetById(targetId).defaultPrompt.trim();

    if (!edited || edited === defaultVal) {
      delete state.customPrompts[targetId];
    } else {
      state.customPrompts[targetId] = edited;
    }
    state.settings.activePresetId = targetId;
    safeSetLocalStorage(STORAGE_KEYS.CUSTOM_PROMPTS, JSON.stringify(state.customPrompts));
    persistSettings();
    renderPresets();
    closeModal('prompt-modal');
    showToast('システムプロンプトを更新・適用しました', 'cyan');
  });

  // Zero-Log Audit & Panic Wipe Modal
  el['btn-export-json'].addEventListener('click', exportThreadsAsJson);
  el['btn-panic-wipe'].addEventListener('click', executePanicWipe);

  // Composer: Multimodal Image Attachment + Paste + Keyboard
  el['btn-attach-image'].addEventListener('click', () => el['input-file-image'].click());
  el['input-file-image'].addEventListener('change', async (e) => {
    await handleImageFiles(e.target.files);
    e.target.value = '';
  });

  el['attachment-strip'].addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove-attachment]');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-remove-attachment'));
    state.pendingImages.splice(idx, 1);
    renderAttachmentPreviews();
  });

  el['composer-textarea'].addEventListener('input', autoResizeTextarea);

  el['composer-textarea'].addEventListener('paste', async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgFiles = items
      .filter((it) => it.type.startsWith('image/'))
      .map((it) => it.getAsFile())
      .filter(Boolean);
    if (imgFiles.length > 0) {
      await handleImageFiles(imgFiles);
    }
  });

  el['composer-textarea'].addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      // On mobile touch keyboards, let Enter insert newline naturally unless physical desktop keyboard
      const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
      if (!isCoarsePointer) {
        e.preventDefault();
        handleSendMessage();
      }
    }
  });

  el['btn-send-msg'].addEventListener('click', handleSendMessage);

  el['btn-stop-stream'].addEventListener('click', () => {
    if (state.abortController) {
      state.abortController.abort();
    }
  });

  // Delegated Actions inside Chat Container (Quick Starters, Copy Code, Copy Message, G4 Embed Fallback)
  el['chat-container'].addEventListener('click', async (e) => {
    const starterBtn = e.target.closest('[data-starter-preset]');
    if (starterBtn) {
      const pid = starterBtn.getAttribute('data-starter-preset');
      const preset = getPresetById(pid);
      state.settings.activePresetId = preset.id;
      persistSettings();
      renderPresets();
      el['composer-textarea'].value = preset.starterPrompt;
      autoResizeTextarea();
      el['composer-textarea'].focus();
      return;
    }

    const heroAction = e.target.closest('[data-hero-action]');
    if (heroAction) {
      const act = heroAction.getAttribute('data-hero-action');
      if (act === 'open-guide') openModal('guide-modal');
      if (act === 'open-audit') openModal('audit-modal');
      return;
    }

    const copyCodeBtn = e.target.closest('[data-copy-code]');
    if (copyCodeBtn) {
      const id = copyCodeBtn.getAttribute('data-copy-code');
      const code = state.codeSnippets.get(id) || '';
      await navigator.clipboard.writeText(code).catch(() => {});
      const prev = copyCodeBtn.textContent;
      copyCodeBtn.textContent = 'COPIED';
      setTimeout(() => {
        copyCodeBtn.textContent = prev;
      }, 1400);
      return;
    }

    const copyMsgBtn = e.target.closest('[data-copy-msg]');
    if (copyMsgBtn) {
      const msgId = copyMsgBtn.getAttribute('data-copy-msg');
      const msg = getActiveThread().messages.find((m) => m.id === msgId);
      if (msg?.text) {
        await navigator.clipboard.writeText(msg.text).catch(() => {});
        showToast('メッセージをコピーしました', 'cyan', 1800);
      }
      return;
    }

    const fallbackEmbedBtn = e.target.closest('[data-action="switch-g4-embed"]');
    if (fallbackEmbedBtn) {
      state.settings.activeMode = 'C';
      state.settings.g4SubView = 'embed';
      persistSettings();
      await applyActiveModeUI();
      showToast('フルスタジオ埋め込み画面に切り替えました', 'cyan');
    }
  });

  // Escape key closes open modals or drawer
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeDrawer();
    ['settings-modal', 'guide-modal', 'prompt-modal', 'audit-modal'].forEach(closeModal);
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
async function boot() {
  bindElements();
  loadStateFromStorage();
  renderPresets();
  renderThreadDrawer();
  populateOpenRouterModelDropdown();
  bindEvents();
  await applyActiveModeUI();

  // Startup auto-fetch of OpenRouter free models (pricing.prompt === "0")
  fetchOpenRouterFreeModels(false);
}

boot();
