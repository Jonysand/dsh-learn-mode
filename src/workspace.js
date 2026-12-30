// Native learning workspace rendered inside DSH. It mirrors the original Vibe
// Learning page (directory, map, note rail, retell pages, marks, colors) but
// runs entirely inside the DSH client and talks only to this plugin's own host
// routes. It never loads a webpage, iframe, or the old service.
const LEARN_VIEW_KINDS = { draw: '图', steps: '一步步的图', tree: '组成', web: '关系', flow: '流程', compare: '对比', cause: '因果', analogy: '类比', layers: '分层', instance: '实物', timeline: '历史', scale: '尺度', formula: '公式' }
const LEARN_REL_LABELS = { contains: '包含', partOf: '属于', isa: '是一种', kind: '它的一种', needs: '依赖', usedBy: '被依赖', causes: '导致', because: '起因', contrast: '对比', extends: '延伸', example: '例子' }

function ensureLearnPurifyHooks() {
  if (!window.DOMPurify || window.__dshLearnPurifyHooked) return
  window.__dshLearnPurifyHooked = true
  const ns = 'http://www.w3.org/2000/svg'
  window.DOMPurify.addHook('afterSanitizeAttributes', (el) => {
    if (el.tagName === 'A' && /^https?:/i.test(el.getAttribute('href') || '')) {
      el.setAttribute('target', '_blank')
      el.setAttribute('rel', 'noopener')
    }
  })
  window.DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
    if (node.namespaceURI !== ns) return
    const v = String(data.attrValue || '')
    if ((data.attrName === 'href' || data.attrName === 'xlink:href') && !v.startsWith('#')) data.keepAttr = false
    else if (/url\(\s*['"]?(?!#)/i.test(v)) data.keepAttr = false
  })
}

let learnSvgSeq = 0
function fixLearnViewDrawings(scope) {
  if (!scope || !scope.querySelectorAll) return
  scope.querySelectorAll('.dw svg').forEach((svg) => {
    if (svg.dataset.fixed) return
    svg.dataset.fixed = '1'
    const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
    if (vb.length === 4 && vb[2] > 0) svg.style.maxWidth = vb[2] + 'px'
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    const pre = 'd' + (++learnSvgSeq) + '-'
    const map = {}
    svg.querySelectorAll('[id]').forEach((el) => { map[el.id] = pre + el.id; el.id = pre + el.id })
    if (!Object.keys(map).length) return
    const fix = (value) => value.replace(/url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/g, (m, id) => (map[id] ? 'url(#' + map[id] + ')' : m)).replace(/^#(.+)$/, (m, id) => (map[id] ? '#' + map[id] : m))
    svg.querySelectorAll('*').forEach((el) => { for (const a of [...el.attributes]) { const value = fix(a.value); if (value !== a.value) el.setAttribute(a.name, value) } })
  })
}

function applyLearnStep(st, rawK) {
  if (!st) return 0
  const frames = st.querySelectorAll('.st-frame')
  const count = st.classList.contains('says')
    ? Math.max(st.querySelectorAll('.st-dot').length, st.querySelectorAll('.st-pic [data-say]').length, 1)
    : (frames.length || st.querySelectorAll('.st-dot').length || 1)
  const k = Math.max(0, Math.min(count - 1, Number(rawK) || 0))
  frames.forEach((f, i) => f.classList.toggle('on', i === k))
  st.querySelectorAll('.st-dot').forEach((d, i) => d.classList.toggle('on', i === k))
  const prev = st.querySelector('[data-stmove="-1"]')
  const next = st.querySelector('[data-stmove="1"]')
  if (prev) prev.disabled = k === 0
  if (next) next.disabled = k === count - 1
  st.querySelectorAll('.st-pic [data-step]').forEach((el) => {
    const m = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(el.getAttribute('data-step'))
    if (m) el.classList.toggle('st-off', k + 1 < +m[1] || (m[2] != null && k + 1 > +m[2]))
  })
  st.querySelectorAll('.st-pic [data-say]').forEach((el) => {
    const n = parseInt(el.getAttribute('data-say'), 10)
    if (!n) return
    el.classList.toggle('st-off', k + 1 < n)
    el.classList.toggle('st-said', k + 1 > n)
  })
  return k
}

function mountLearnWorkspace(container, options) {
  'use strict'
  const sessionId = options.sessionId
  const BASE = '/plugin/learn-mode'
  const SVG_NS = 'http://www.w3.org/2000/svg'
  const RT = '~r'
  const TAGS = [['red', '红'], ['pink', '粉'], ['coral', '珊瑚'], ['orange', '橙'], ['brown', '棕'], ['sand', '沙'], ['lime', '青柠'], ['green', '绿'], ['mint', '薄荷'], ['teal', '青'], ['cyan', '湖蓝'], ['sky', '天蓝'], ['indigo', '靛蓝'], ['violet', '紫罗兰'], ['purple', '紫'], ['magenta', '品红'], ['gray', '灰'], ['slate', '石板']]
  const ERR = {
    service_down: '连不上本机学习服务，稍后再试。',
    rate_limited: 'AI 现在太忙，或者用量到上限了。过一会儿再试。',
    busy: '这条分支已经有回答在写，等它答完再问。',
    cancelled: '已停止，问题已放回输入框。',
    empty: '这次模型没有返回内容，问题已放回输入框，换个问法再试一次。',
    upstream_error: '连接中断了，问题已放回输入框。再问一次试试。',
  }
  const ICON_RETELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7.5L7 21v-3.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z"/><path d="M14.9 11.3a2.9 2.9 0 1 1-1-2.4M14.3 7.1l-.4 1.8 1.8.4"/></svg>'
  const ICON_TRASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.6 7V5.4A1.4 1.4 0 0 1 11 4h2a1.4 1.4 0 0 1 1.4 1.4V7"/><path d="M6.9 7l.7 12.1a1.6 1.6 0 0 0 1.6 1.5h5.6a1.6 1.6 0 0 0 1.6-1.5L17.1 7"/><path d="M10.2 11v6"/><path d="M13.8 11v6"/></svg>'
  const iconKeep = (on) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10a1 1 0 0 1 1 1V20.5l-6-4-6 4V4.5a1 1 0 0 1 1-1z"/><path class="k-plus" d="' + (on ? 'M9 10.2l2.2 2.2 4-4.2' : 'M12 7v6.5M8.75 10.25h6.5') + '"/></svg>'

  container.className = 'vl-workspace'
  container.innerHTML = `
<div class="app">
  <header class="top">
    <button type="button" class="btn close-ws" id="btn-close-ws" title="回到 DSH 会话"><span aria-hidden="true">×</span><span class="ws-close-label">返回会话</span></button>
    <button type="button" class="btn" id="btn-back">← 返回</button>
    <nav class="crumbs" id="crumbs" aria-label="在哪一页"></nav>
    <button type="button" class="btn" id="btn-retells" data-go="${RT}" hidden>复述</button>
    <select class="page-jump" id="page-jump" aria-label="切换到其它页" title="切换到其它页"></select>
    <button type="button" class="btn" id="btn-map" title="所有页和问题画成一张地图">地图</button>
    <button type="button" class="btn" id="btn-models" title="收进思维模型的图">思维模型</button>
    <button type="button" class="btn" id="btn-rename" title="重命名学习项目">重命名</button>
  </header>
  <section class="view" aria-label="问答">
    <div class="scroll" id="stream-scroll"><div class="grid" id="stream"></div></div>
    <form class="composer" id="ask-form">
      <div class="grid"><div class="composer-in">
        <div class="ask-row">
          <label class="sr" for="ask-input">你的问题</label>
          <textarea id="ask-input" rows="1" placeholder="想到什么就问"></textarea>
          <button type="button" class="send stop" id="btn-stop" title="停止回答" aria-label="停止回答" hidden><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/></svg></button>
          <button type="submit" class="send" id="btn-send" title="问（Enter）" aria-label="问"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <p class="hint" id="ask-status"></p>
      </div></div>
    </form>
    <div class="mapview" id="mapview" hidden><div class="map-head"><b>地图</b><button type="button" class="btn sm" id="map-close">关闭</button></div><div class="map-scroll" id="map-scroll"></div></div>
  </section>
</div>
<div class="selbar" id="selbar" role="toolbar" aria-label="选中的这段" hidden></div>
<div class="cpop" id="cpop" role="menu" aria-label="给这一页标颜色" hidden></div>
<div class="modal" id="modal" hidden><div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><b id="modal-title"></b><button type="button" class="btn sm" id="modal-close">关闭</button></div><div class="modal-body" id="modal-body"></div></div></div>
<div class="toast" id="toast" role="status" hidden></div>
<div class="undo" id="undo" hidden></div>`

  const $ = (id) => container.querySelector('#' + CSS.escape(id))
  const root = container
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const now = () => new Date().toISOString()
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const arr = (v) => (Array.isArray(v) ? v : [])
  const str = (v) => typeof v === 'string' && v.trim()
  const clean = (o) => JSON.parse(JSON.stringify(o))
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const plain = (t) => String(t == null ? '' : t).replace(/\s+/g, ' ').trim()
  const short = (s, n) => { const t = plain(s); return t.length > n ? t.slice(0, n) + '…' : t }
  const pad = (n) => String(n).padStart(2, '0')
  const ago = (iso) => {
    const t = Date.parse(iso)
    if (!t) return ''
    const s = (Date.now() - t) / 1000
    if (s < 60) return '刚刚'
    if (s < 3600) return Math.floor(s / 60) + ' 分钟前'
    if (s < 86400) return Math.floor(s / 3600) + ' 小时前'
    if (s < 2 * 86400) return '昨天'
    const d = new Date(t)
    return (d.getFullYear() === new Date().getFullYear() ? '' : d.getFullYear() + ' 年 ') + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日'
  }

  let TOPIC = { title: '学习项目', sessionId }
  const S = {
    ready: false,
    qas: [],
    pendings: {},
    page: '',
    draft: null,
    active: null,
    inputs: {},
    localDirty: new Set(),
    drafts: {},
    streamDirty: false,
    modalKind: null,
    stepAt: {},
    undoFiles: [],
    backStack: [],
    sample: null,
    pollTimer: 0,
    failed: {},
    disposed: false,
    modelsOpen: false,
    composing: false,
    pendingUiRefresh: false,
    lastUpdatedAt: null,
    lastTrashCount: null,
  }

  const apiCall = async (pathname, init) => {
    const response = await fetch(`${BASE}${pathname}`, Object.assign({ cache: 'no-store' }, init || {}))
    let body = {}
    try { body = await response.json() } catch { /* empty */ }
    if (!response.ok) {
      const error = Object.assign(new Error(body && body.message ? body.message : `HTTP ${response.status}`), { status: response.status, code: body && body.code ? body.code : '' })
      throw error
    }
    return body
  }
  const postJson = (pathname, body, extra) => apiCall(pathname, Object.assign({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, extra || {}))

  // Markdown and SVG sanitization are provided by local vendor files loaded by
  // the DSH client shell; no CDN or external network request is involved.
  ensureLearnPurifyHooks()
  function md(src) {
    const text = String(src == null ? '' : src)
    if (window.marked && window.DOMPurify) {
      ensureLearnPurifyHooks()
      try { return window.DOMPurify.sanitize(window.marked.parse(text, { breaks: true, gfm: true })) } catch { /* fallback */ }
    }
    return text.split(/\n{2,}/).map((p) => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('')
  }

  const { RENDER, viewHTML } = createLearnFigureRenderer({ md })
  const fixDrawings = fixLearnViewDrawings
  function blockHTML(b, key) {
    if (!b) return ''
    if (b.t === 'text') return '<div class="md a-text">' + md(b.md) + '</div>'
    if (b.t === 'view') return viewHTML(b)
    if (b.t === 'fold') {
      return '<details class="fold' + (b.kind ? ' fold-' + esc(b.kind) : '') + '"' + (key ? ' data-fold="' + esc(key) + '"' : '') + '><summary>' + esc(b.title) + '</summary><div class="md">' + md(b.md || '') + '</div></details>'
    }
    if (b.t === 'saved') {
      const name = String(b.path || '').replace(/^\.?\/?files\//, '')
      return '<button type="button" class="saved" data-file="' + esc(name) + '">已存到资料：' + esc(name) + (b.note ? '<small>' + esc(b.note) + '</small>' : '') + '</button>'
    }
    if (b.t === 'sources') return sourcesHTML(b)
    return ''
  }
  function sourcesHTML(b) {
    const items = arr(b.items).filter((it) => it && typeof it === 'object')
    if (!items.length) return ''
    return '<section class="src-box" aria-label="出处与证据">' + items.map((it, i) => {
      const id = String(it.id || 'S' + (i + 1))
      const u = typeof it.url === 'string' && /^https?:\/\//i.test(it.url) ? it.url : ''
      const title = String(it.title || u || it.path || '来源')
      const verified = it.verified === true
      const viaLabel = !verified ? '本次未核实' : it.via === 'read' ? '本地文件' : it.via === 'search' ? '搜索摘要' : '已读网页'
      const chipCls = !verified ? 'warn' : it.via === 'search' ? 'dim' : 'ok'
      const titleHtml = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(title) + '</a>' : '<span>' + esc(title) + '</span>'
      const qlabel = it.quoteVerified === true ? '已与原文逐字核对' : (verified ? '引用摘要（未逐字匹配）' : '模型给出，未核对原文')
      const pendingCheck = it.verified === undefined
      const snapRel = typeof it.snapshot === 'string' ? it.snapshot.replace(/^\.?\/?files\//, '') : ''
      return '<div class="src-item"><div class="src-head"><span class="src-id">' + esc(id) + '</span>' + titleHtml + '<span class="src-chip ' + (pendingCheck ? 'dim' : chipCls) + '">' + (pendingCheck ? '核对来源中' : viaLabel) + '</span></div>' +
        (it.note ? '<p class="src-note">' + esc(it.note) + '</p>' : '') +
        (it.quote ? '<blockquote class="src-quote">' + esc(it.quote) + '<small>' + qlabel + '</small></blockquote>' : '') +
        (verified && it.excerpt ? '<details class="src-ex"><summary>看工具读到的原文片段</summary><div class="src-ex-body">' + esc(String(it.excerpt).slice(0, 1200)) + '</div></details>' : '') +
        (verified && snapRel ? '<div><button type="button" class="linkish src-snap" data-file="' + esc(snapRel) + '">打开来源快照</button></div>' : '') + '</div>'
    }).join('') + '</section>'
  }
  // ---------- parsing answers for live streaming ----------
  function scan(text) {
    const objects = []
    let depth = 0
    let start = -1
    let inString = false
    let escaped = false
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]
      if (inString) {
        if (escaped) escaped = false
        else if (ch === '\\') escaped = true
        else if (ch === '"') inString = false
        continue
      }
      if (ch === '"') { if (depth > 0) inString = true; continue }
      if (ch === '{') { if (depth === 0) start = i; depth++ }
      else if (ch === '}' && depth > 0) {
        depth--
        if (depth === 0) { try { objects.push(JSON.parse(text.slice(start, i + 1))) } catch { /* skip */ } start = -1 }
      }
    }
    return { objects, tail: depth > 0 ? start : -1 }
  }
  function repair(source) {
    const stack = []
    const cuts = []
    let inString = false
    let escaped = false
    const closers = () => stack.slice().reverse().map((c) => (c === '{' ? '}' : ']')).join('')
    for (let i = 0; i < source.length; i++) {
      const ch = source[i]
      if (inString) {
        if (escaped) escaped = false
        else if (ch === '\\') escaped = true
        else if (ch === '"') inString = false
        continue
      }
      if (ch === '"') inString = true
      else if (ch === '{' || ch === '[') stack.push(ch)
      else if (ch === '}' || ch === ']') { stack.pop(); cuts.push([i + 1, closers()]) }
      else if (ch === ',') cuts.push([i, closers()])
    }
    const tries = [inString ? source.slice(0, escaped ? -1 : undefined).replace(/\\u[0-9a-fA-F]{0,3}$/, '') + '"' + closers() : source + closers()]
    for (let k = cuts.length - 1; k >= 0 && tries.length < 6; k--) tries.push(source.slice(0, cuts[k][0]) + cuts[k][1])
    for (const attempt of tries) { try { return JSON.parse(attempt) } catch { /* next */ } }
    return null
  }
  function normalizeClientBlock(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    if (parsed.t === 'view' || RENDER[parsed.kind]) {
      const view = parsed.t === 'view' ? Object.assign({}, parsed) : Object.assign({ t: 'view' }, parsed)
      if (!RENDER[view.kind]) return null
      return view
    }
    if (parsed.t === 'saved') return { t: 'saved', path: String(parsed.path || ''), note: String(parsed.note || '') }
    if (parsed.t === 'fold' && str(parsed.title)) return { t: 'fold', title: String(parsed.title), md: String(parsed.md || '') }
    if (parsed.t === 'sources' && Array.isArray(parsed.items)) return { t: 'sources', items: parsed.items }
    return null
  }
  // Parse learn-view fences for completed answers; when live=true also repair an
  // unfinished last fence so text/steps can appear while the model is typing.
  function parseFencesClient(raw, live) {
    const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n')
    const blocks = []
    let textLines = []
    let i = 0
    let partial = false
    const flush = () => {
      const value = textLines.join('\n').trim()
      if (value) blocks.push({ t: 'text', md: value })
      textLines = []
    }
    while (i < lines.length) {
      const open = /^\s*```\s*([A-Za-z0-9_-]*)\s*$/.exec(lines[i])
      if (!open) { textLines.push(lines[i]); i++; continue }
      const lang = (open[1] || '').toLowerCase()
      let end = -1
      for (let j = i + 1; j < lines.length; j++) if (/^\s*```\s*$/.test(lines[j])) { end = j; break }
      if (end < 0) {
        if (live && (lang === 'learn-view' || lang === 'learn-saved' || lang === 'json' || lang === '')) {
          const content = lines.slice(i + 1).join('\n').trim()
          const repaired = repair(content)
          const parsed = normalizeClientBlock(repaired)
          if (parsed) { flush(); blocks.push(parsed) } else partial = true
          break
        }
        textLines.push(...lines.slice(i))
        break
      }
      const content = lines.slice(i + 1, end).join('\n').trim()
      if (lang === 'learn-view' || lang === 'learn-saved' || lang === 'json' || lang === '') {
        let parsed = null
        try { parsed = normalizeClientBlock(JSON.parse(content)) } catch { parsed = null }
        if (parsed) { flush(); blocks.push(parsed); i = end + 1; continue }
      }
      textLines.push(...lines.slice(i, end + 1))
      i = end + 1
    }
    flush()
    return { blocks, partial }
  }

  // ---------- page helpers ----------
  const pageOf = (qa) => (qa && qa.thread) || ''
  const qaById = (id) => S.qas.find((qa) => qa.id === id) || null
  const pageQAs = (t) => S.qas.filter((qa) => pageOf(qa) === t)
  function anchorOf(t) {
    if (!t) return null
    if (S.draft && S.draft.t === t && S.draft.anchor) return S.draft.anchor
    const qa = S.qas.find((item) => item.thread === t && item.anchor)
    return qa ? qa.anchor : null
  }
  function notesOn(qaId) {
    const seen = new Set()
    const out = []
    for (const qa of S.qas) if (qa.anchor && qa.anchor.qa === qaId && !seen.has(qa.thread)) { seen.add(qa.thread); out.push({ t: qa.thread, anchor: qa.anchor }) }
    if (S.draft && S.draft.anchor && S.draft.anchor.qa === qaId && !seen.has(S.draft.t)) out.push({ t: S.draft.t, anchor: S.draft.anchor })
    return out.sort((a, b) => a.anchor.start - b.anchor.start)
  }
  const retellOf = (t) => {
    if (!t || t === RT) return null
    const qa = S.qas.find((item) => item.thread === t && item.retell)
    if (qa) return qa.retell
    return S.draft && S.draft.t === t && S.draft.retell ? S.draft.retell : null
  }
  function retellPages() {
    const last = {}
    for (const qa of S.qas) if (qa.thread && (last[qa.thread] == null || String(qa.at) > last[qa.thread])) last[qa.thread] = String(qa.at)
    const threads = [...new Set(S.qas.filter((qa) => qa.retell && qa.thread).map((qa) => qa.thread))].sort((a, b) => last[b].localeCompare(last[a]))
    if (S.draft && S.draft.retell && S.draft.t === S.page && !threads.includes(S.draft.t)) threads.unshift(S.draft.t)
    return threads
  }
  const retellsOf = (qaId) => retellPages().filter((t) => { const r = retellOf(t); return r && r.qa === qaId && pageQAs(t).length })
  function pageLabel(t) {
    if (!t) return TOPIC.title
    if (t === RT) return '复述'
    const r = retellOf(t)
    if (r) { const src = qaById(r.qa); return src ? plain(src.q) : '原回答找不到了' }
    const an = anchorOf(t)
    return plain(an ? an.text : '')
  }
  function parentOf(t) {
    if (t === RT) return ''
    if (retellOf(t)) return RT
    const an = anchorOf(t)
    const src = an && qaById(an.qa)
    return src ? pageOf(src) : ''
  }
  function pathTo(t) {
    const out = []
    const seen = new Set()
    for (let cursor = t, count = 0; cursor && count < 50 && !seen.has(cursor); count++) {
      seen.add(cursor)
      out.unshift(cursor)
      cursor = parentOf(cursor)
    }
    return out
  }
  function childPagesOf(t) {
    if (t === RT) return retellPages()
    const out = []
    for (const qa of pageQAs(t)) for (const n of notesOn(qa.id)) if (pageQAs(n.t).length || S.pendings[n.t]) out.push(n.t)
    return out
  }
  const headOf = (t) => (t ? S.qas.find((qa) => qa.thread === t && (qa.anchor || qa.retell)) || null : null)
  const colorOf = (t) => { const h = headOf(t); return h && TAGS.some(([k]) => k === h.color) ? h.color : '' }
  const tagAttr = (t) => (colorOf(t) ? ' data-tag="' + colorOf(t) + '"' : '')
  const cpickHTML = (t, cls) => '<button type="button" class="' + cls + '" data-cpick="' + esc(t) + '"' + tagAttr(t) + ' title="给这一页标颜色" aria-label="给这一页标颜色">' + (cls === 'cpick' ? '颜色' : '') + '</button>'
  function notePages(t) {
    const out = [t]
    for (let i = 0; i < out.length; i++) for (const x of childPagesOf(out[i])) if (!out.includes(x) && x !== RT) out.push(x)
    return out
  }
  function delLabel(t) {
    if (delArm !== t) return '删除'
    const more = notePages(t).length - 1
    return more ? '连下面 ' + more + ' 条备注一起删' : '确定删除'
  }
  function pendList() {
    return Object.keys(S.pendings).map((key) => S.pendings[key]).filter(Boolean)
  }
  const pendCount = () => pendList().length

  // ---------- text ranges, marks, anchors ----------
  const answerOf = (qa) => container.querySelector('#main .qa[data-qa="' + CSS.escape(qa.id) + '"] .a')
  const questionOf = (qa) => container.querySelector('#main .qa[data-qa="' + CSS.escape(qa.id) + '"] .q')
  const marksKey = (w) => (w === 'q' ? 'qmarks' : 'marks')
  function textOffset(rootNode, node, off) {
    const r = document.createRange()
    r.setStart(rootNode, 0)
    r.setEnd(node, off)
    return r.toString().length
  }
  function locate(full, m) {
    let a = m.start
    let b = m.end
    if (plain(full.slice(a, b)) !== plain(m.text)) {
      a = full.indexOf(m.text)
      if (a < 0) return null
      b = a + m.text.length
    }
    return [a, b]
  }
  function wrapRange(rootNode, start, end, make) {
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT)
    const nodes = []
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n)
    let pos = 0
    for (const n of nodes) {
      const len = n.data.length
      const a = Math.max(start, pos) - pos
      const b = Math.min(end, pos + len) - pos
      pos += len
      if (b <= a || !n.data.slice(a, b).trim()) continue
      let t = n
      if (a > 0) t = t.splitText(a)
      if (b - a < t.data.length) t.splitText(b - a)
      const m = make(t.parentNode.namespaceURI === SVG_NS)
      t.parentNode.insertBefore(m, t)
      m.appendChild(t)
    }
  }
  function applyMarks(qa) {
    for (const w of ['a', 'q']) {
      const rootNode = w === 'q' ? questionOf(qa) : answerOf(qa)
      const list = arr(qa[marksKey(w)])
      if (!rootNode || !list.length) continue
      const full = rootNode.textContent
      list.forEach((m, i) => {
        const r = locate(full, m)
        if (r) wrapRange(rootNode, r[0], r[1], (svg) => { const el = svg ? document.createElementNS(SVG_NS, 'tspan') : document.createElement('mark'); el.setAttribute('class', 'hl'); el.dataset.m = i; el.dataset.in = w; return el })
      })
    }
  }
  function applyAnchors(qa) {
    const rootNode = answerOf(qa)
    if (!rootNode) return
    const full = rootNode.textContent
    for (const n of notesOn(qa.id)) {
      const r = locate(full, n.anchor)
      if (r) wrapRange(rootNode, r[0], r[1], (svg) => { const el = svg ? document.createElementNS(SVG_NS, 'tspan') : document.createElement('span'); el.setAttribute('class', 'cm' + (S.active === n.t ? ' on' : '')); el.dataset.t = n.t; if (colorOf(n.t)) el.dataset.tag = colorOf(n.t); return el })
    }
  }
  function selectionInfo() {
    const sel = window.getSelection()
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null
    const r = sel.getRangeAt(0)
    const at = (n) => { const el = n.nodeType === 1 ? n : n.parentElement; return el && el.closest('#main .qa[data-qa] .a, #main .qa[data-qa] .q') }
    const rootEl = at(r.startContainer)
    if (!rootEl || rootEl !== at(r.endContainer)) return null
    if (!container.contains(rootEl)) return null
    const qa = qaById(rootEl.closest('.qa').dataset.qa)
    if (!sel.toString().trim() || !qa) return null
    return { qa, in: rootEl.classList.contains('q') ? 'q' : 'a', start: textOffset(rootEl, r.startContainer, r.startOffset), end: textOffset(rootEl, r.endContainer, r.endOffset), full: rootEl.textContent, rect: r.getBoundingClientRect() }
  }
  function showBar(info, rect) {
    SB = info
    const ask = info.in === 'a' ? '<button type="button" data-sb="note">问 AI</button>' : ''
    if (info.mark != null) bar.innerHTML = ask + '<button type="button" data-sb="unmark">取消标记</button>'
    else bar.innerHTML = ask + '<button type="button" data-sb="mark">标记</button>'
    bar.hidden = false
    const w = bar.offsetWidth
    const h = bar.offsetHeight
    const head = container.querySelector('.top').getBoundingClientRect().bottom
    const top = rect.top - h - 10 < head ? rect.bottom + 10 : rect.top - h - 10
    bar.style.top = Math.min(window.innerHeight - h - 8, Math.max(head + 4, top)) + 'px'
    bar.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, rect.left + rect.width / 2 - w / 2)) + 'px'
  }
  function hideBar() { bar.hidden = true; SB = null }
  function checkSelection() {
    const info = selectionInfo()
    if (info) showBar(info, info.rect)
    else if (!SB || SB.mark == null) hideBar()
  }
  function trimRange(full, start, end) {
    let a = Math.min(start, end)
    let b = Math.max(start, end)
    while (a < b && /\s/.test(full[a])) a++
    while (b > a && /\s/.test(full[b - 1])) b--
    return [a, b]
  }
  function startNote(info) {
    const [a, b] = trimRange(info.full, info.start, info.end)
    if (b <= a) return
    if (S.draft && S.pendings[S.draft.t]) { toast('这条新备注正在回答，等它答完。'); return }
    S.draft = { t: newId(), anchor: { qa: info.qa.id, start: a, end: b, text: info.full.slice(a, b) } }
    S.active = S.draft.t
    renderStream()
    layoutRail()
    const el = container.querySelector('.card-input[data-t="' + CSS.escape(S.draft.t) + '"]')
    if (el) el.focus({ preventScroll: true })
  }
  function addMark(info) {
    let [a, b] = trimRange(info.full, info.start, info.end)
    if (b <= a) return
    const qa = info.qa
    const key = marksKey(info.in)
    const keep = []
    for (const m of arr(qa[key])) {
      if (m.end < a || m.start > b) keep.push(m)
      else { a = Math.min(a, m.start); b = Math.max(b, m.end) }
    }
    qa[key] = keep.concat([{ start: a, end: b, text: info.full.slice(a, b) }]).sort((x, y) => x.start - y.start)
    S.localDirty.add(qa.id)
    renderStream()
    void saveQA(qa)
  }
  function barAction(act) {
    let info = SB
    hideBar()
    try { window.getSelection().removeAllRanges() } catch { /* ignore */ }
    if (!info) return
    // Polling replaces S.qas array entries; resolve the same QA id again so a
    // mark that was selected a moment ago updates the live object.
    info = Object.assign({}, info, { qa: qaById(info.qa.id) || info.qa })
    if (act === 'note') startNote(info)
    else if (act === 'mark') addMark(info)
    else if (act === 'unmark') {
      const key = marksKey(info.in)
      info.qa[key].splice(info.mark, 1)
      if (!info.qa[key].length) delete info.qa[key]
      S.localDirty.add(info.qa.id)
      renderStream()
      void saveQA(info.qa)
    }
  }
  const bar = $('selbar')
  let SB = null
  // ---------- page rendering ----------
  const keySteps = (html, key) => String(html).replace(/<div class="st(?: [^"]*)?">/, (match) => match.slice(0, -1) + ' data-key="' + esc(key) + '">')
  const keyedBlockHTML = (b, key) => (b && b.t === 'view' && b.kind === 'steps' ? keySteps(blockHTML(b, key), key) : blockHTML(b, key))
  function qaHTML(qa) {
    const blocks = arr(qa.blocks)
    const t = pageOf(qa)
    const inRetell = !!retellOf(t)
    const inner = blocks.map((b, i) => {
      let html = blockHTML(b, qa.id + ':' + i)
      if (b.t === 'view' && b.kind === 'steps') html = keySteps(html, qa.id + ':' + i)
      if (!inRetell || b.t !== 'view' || b.kind !== 'draw' || !html) return html
      const on = !!b.kept
      return html.replace(/^<figure class="view-fig/, '<figure class="view-fig keepable').replace(/<\/figure>$/, '<button type="button" class="ico keep' + (on ? ' on' : '') + '" data-keep="' + esc(qa.id) + '" data-i="' + i + '" aria-label="' + (on ? '已收进思维模型' : '收进思维模型') + '" data-tip="' + (on ? '已收进思维模型' : '收进思维模型') + '">' + iconKeep(on) + '</button></figure>')
    }).join('')
    const rt = inRetell ? '' : '<button type="button" class="ico rt' + (retellsOf(qa.id).length ? ' on' : '') + '" data-retell="' + esc(qa.id) + '" aria-label="复述" data-tip="复述">' + ICON_RETELL + '</button>'
    const delq = inRetell ? '' : '<button type="button" class="ico delq' + (delArm === qa.id ? ' arm' : '') + '" data-delq="' + esc(qa.id) + '" aria-label="删除这条回答" data-tip="删除这条回答">' + ICON_TRASH + '</button>'
    return '<article class="qa" id="qa-' + esc(qa.id) + '" data-qa="' + esc(qa.id) + '"><div class="q">' + esc(qa.q) + '</div>' +
      '<div class="a">' + inner + (qa.interrupted ? '<p class="hint">回答中断了，上面是收到的部分。</p>' : '') + rt + delq + '</div></article>'
  }
  function streamHTML(t, qs) {
    const p = S.pendings[t] || null
    const pend = () => '<article class="qa pending-qa"><div class="q">' + esc(p.q) + '</div><div class="a pending-box" data-pend-t="' + esc(t) + '">' + pendingInner(p) + '</div></article>'
    return qs.map(qaHTML).join('') + (p ? pend() : '')
  }
  function emptyHTML() {
    return '<section class="empty"><h1>' + esc(TOPIC.title) + '</h1>' +
      '<div class="starters">' +
      '<button type="button" class="fq" data-starter-suggest="用三步讲清楚：这个概念是什么、怎么工作、什么时候用">先问一个概念，看看分步图解</button>' +
      '<button type="button" class="fq" data-starter-suggest="把我刚问过的内容整理成一份可复习的速查表">把学过的内容整理成速查表</button>' +
      '</div></section>'
  }
  function tocHTML() {
    const onPath = new Set(pathTo(S.page))
    const kidsOf = (t, seen) => childPagesOf(t).filter((x) => !seen.has(x))
    const item = (t, seen) => {
      seen = new Set(seen).add(t)
      const label = pageLabel(t)
      const running = S.pendings[t] ? '<i class="run-dot" title="正在回答"></i>' : ''
      const title = label + (S.pendings[t] ? '（正在回答）' : '')
      const kids = kidsOf(t, seen)
      return '<li><button type="button" class="toc-i' + (t && t !== RT ? '' : ' toc-root') + (t === S.page ? ' now' : onPath.has(t) ? ' on-path' : '') + '" data-go="' + esc(t) + '"' + tagAttr(t) + ' title="' + esc(title) + '">' + running + '<span>' + esc(label) + '</span></button>' +
        (kids.length ? '<ul>' + kids.map((k) => item(k, seen)).join('') + '</ul>' : '') + '</li>'
    }
    const flat = (html) => html.replace(/^<li>([\s\S]*?)<ul>([\s\S]*)<\/ul><\/li>$/, '<li>$1</li>$2')
    const group = retellPages().length ? flat(item(RT)).replace(/^<li>/, '<li class="toc-group">') : ''
    return '<p class="toc-title">目录</p><ul>' + flat(item('', new Set())) + group + '</ul>'
  }
  function trailHTML() {
    const item = (t, label) => t === S.page
      ? '<li class="now" aria-current="page"' + tagAttr(t) + '><span class="trail-i" title="' + esc(label) + '"><span>' + esc(label) + '</span></span></li>'
      : '<li' + tagAttr(t) + '><button type="button" class="trail-i" data-go="' + esc(t) + '" title="' + esc(label) + '"><span>' + esc(label) + '</span></button></li>'
    return '<p class="trail-h">这一页是怎么来的</p><ol>' + item('', TOPIC.title) + pathTo(S.page).map((t) => item(t, t === RT ? pageLabel(t) : '「' + pageLabel(t) + '」')).join('') + '</ol>'
  }
  function retellsHTML() {
    const threads = retellPages().filter((t) => pageQAs(t).length)
    return '<section class="rt-list"><h1>复述</h1>' + (threads.length ? '<div class="rt-grid">' + threads.map((t) => {
      const qs = pageQAs(t)
      const head = headOf(t)
      const kept = qs.reduce((n, q) => n + arr(q.blocks).filter((b) => b.kept).length, 0)
      return '<button type="button" class="rt-card" data-go="' + esc(t) + '"' + tagAttr(t) + '><b>' + esc(pageLabel(t)) + '</b><p>' + esc(head ? plain(head.q) : '') + '</p><span>' +
        [qs.length > 1 ? qs.length + ' 条' : '', kept ? '收进 ' + kept + ' 个思维模型' : '', ago(qs[qs.length - 1].at)].filter(Boolean).join(' · ') + '</span></button>'
    }).join('') + '</div>' : '<p class="hint">还没有复述。</p>') + '</section>'
  }
  function headHTML(t) {
    const r = retellOf(t)
    if (r) {
      const src = qaById(r.qa)
      return '<section class="thread-head rt-head"' + tagAttr(t) + '><h1 class="rt-title">' + ICON_RETELL + '<span>复述「' + esc(src ? short(src.q, 60) : '') + '」</span></h1><p class="hint">' +
        (src ? '<button type="button" class="linkish" data-goqa="' + esc(src.id) + '">看原回答</button>' : '原来的回答找不到了') + (headOf(t) ? ' · ' + cpickHTML(t, 'cpick') : '') + '</p></section>'
    }
    const an = anchorOf(t)
    if (!an) {
      const first = pageQAs(t)[0]
      if (first) return '<section class="thread-head"' + tagAttr(t) + '><div class="q-quote">' + esc(first.q) + '</div><p class="hint"><button type="button" class="linkish" data-go="">回到开头</button>' + ' · ' + cpickHTML(t, 'cpick') + delHTML(t, ' · ') + '</p></section>'
      return '<p class="hint">找不到这一页。<button type="button" class="linkish" data-go="">回到开头</button></p>'
    }
    const src = qaById(an.qa)
    return '<section class="thread-head"' + tagAttr(t) + '><div class="q-quote">' + esc(an.text) + '</div><p class="hint">' + (src ? '出自「' + esc(short(src.q, 40)) + '」的回答 · ' : '') +
      '<button type="button" class="linkish" data-back="' + esc(t) + '">回到原文</button>' + (headOf(t) ? ' · ' + cpickHTML(t, 'cpick') + delHTML(t, ' · ') : '') + '</p></section>'
  }
  const delHTML = (t, sep) => (pendList().some((p) => notePages(t).includes(p.t)) ? '' : (sep || '') + '<button type="button" class="cdel' + (delArm === t ? ' arm' : '') + '" data-del="' + esc(t) + '">' + delLabel(t) + '</button>')
  function cardHTML(n) {
    const qs = pageQAs(n.t)
    const p = S.pendings[n.t] || null
    const pending = !!p
    const draft = S.draft && S.draft.t === n.t
    const count = qs.length + (pending ? 1 : 0)
    let body = qs.map((q) => '<div class="cq">' + esc(q.q) + '</div><div class="ca">' + arr(q.blocks).map((b, i) => keyedBlockHTML(b, q.id + ':' + i)).join('') + '</div>').join('')
    if (pending) body += '<div class="cq">' + esc(p.q) + '</div><div class="ca pending-box" data-pend-t="' + esc(n.t) + '">' + pendingInner(p) + '</div>'
    const btns = (count > 1 ? '<span>' + count + ' 条问答</span>' : '<span></span>') +
      (pending ? '<button type="button" class="linkish" data-cancel-card="' + esc(n.t) + '">停止</button>' : draft ? '<button type="button" class="linkish" data-cancel>取消</button>' : qs.length ? '<span class="card-acts">' + cpickHTML(n.t, 'cpick') + delHTML(n.t) + '</span>' : '')
    return '<div class="card' + (S.active === n.t ? ' on' : '') + '" data-t="' + esc(n.t) + '" data-qa="' + esc(n.anchor.qa) + '"' + tagAttr(n.t) + (qs.length ? ' title="点一下展开成整页"' : '') + '>' +
      '<div class="card-quote">' + esc(n.anchor.text) + '</div>' +
      (body ? '<div class="card-body">' + body + '</div>' : '') +
      '<div class="card-foot"><textarea class="card-input" rows="1" data-t="' + esc(n.t) + '" placeholder="' + (count ? '追问…' : '想问这段什么？') + '">' + esc(S.inputs[n.t] || '') + '</textarea>' +
      '<div class="card-btns">' + btns + '</div></div></div>'
  }
  const statusText = (p) => (p ? (p.status || (p.text ? '在写' : '在想')) + ' · ' + Math.round((Date.now() - p.started) / 1000) + ' 秒' : '')
  function pendingInner(p) {
    const parsed = parseFencesClient(p.text, true)
    let html = ''
    for (const b of parsed.blocks) {
      if (b.t === 'view' && b.kind === 'steps') html += keySteps(blockHTML(b, p.stepKey + html.length), p.stepKey + html.length)
      else html += blockHTML(b, p.stepKey + html.length)
    }
    return html + '<div class="status pend-status" data-pend-status="' + esc(p.t) + '">' + esc(statusText(p)) + '</div>'
  }
  function scheduleStreamRender(scroll) {
    const selecting = (() => { try { const s = window.getSelection(); return !!(s && !s.isCollapsed && s.rangeCount) } catch { return false } })()
    if (selecting || S.composing) { S.streamDirty = true; return }
    renderStream(scroll)
  }
  let selResumeTimer = 0
  function renderCrumbs() {
    const chain = S.page ? pathTo(S.page) : []
    let crumbHtml = '<button type="button" class="crumb" data-go="" title="回到开头那一页">' + esc(short(TOPIC.title, 28)) + '</button>'
    chain.forEach((ct, i) => {
      const label = ct === RT ? '复述' : (pageLabel(ct) || '这一页')
      const mid = i > 0 && i < chain.length - 1
      crumbHtml += '<span class="crumb-wrap' + (mid ? ' mid' : '') + '" style="display:inline-flex;min-width:0;align-items:center"><span class="crumb-sep" aria-hidden="true">/</span>' + (i === chain.length - 1
        ? '<span class="crumb-cur" aria-current="page" title="' + esc(label) + '">' + esc(short(label, 24)) + '</span>'
        : '<button type="button" class="crumb" data-go="' + esc(ct) + '" title="' + esc(label) + '">' + esc(short(label, 18)) + '</button>') + '</span>'
    })
    $('crumbs').innerHTML = crumbHtml
    const pj = $('page-jump')
    if (pj) {
      const options = []
      const walk = (t, depth, seen) => {
        seen = new Set(seen).add(t)
        const label = t === '' ? TOPIC.title + '（开头页）' : short(pageLabel(t) || '这一页', 28)
        const pad = depth ? '　'.repeat(Math.min(5, depth)) + '├ ' : ''
        options.push('<option value="' + esc(t) + '"' + (t === S.page ? ' selected' : '') + '>' + esc(pad + label + (S.pendings[t] ? '（在答）' : '')) + '</option>')
        for (const k of childPagesOf(t)) if (!seen.has(k) && !(k === RT && t === '')) walk(k, t === '' ? 0 : depth + 1, seen)
      }
      walk('', 0, new Set())
      if (retellPages().length || S.page === RT) walk(RT, 0, new Set())
      if (S.page && !options.some((o) => o.includes('value="' + esc(S.page) + '"'))) options.push('<option value="' + esc(S.page) + '" selected>' + esc(short(pageLabel(S.page) || '这一页', 28)) + '</option>')
      pj.innerHTML = options.join('')
      pj.value = S.page
    }
    $('ask-input').placeholder = retellOf(S.page) && !pageQAs(S.page).length ? '用自己的话讲讲' : S.page ? '在这一页接着问' : '想到什么就问'
    $('ask-form').hidden = S.page === RT
    if (!$('ask-form').hidden) autosize()
    $('btn-retells').hidden = S.page !== RT && !retellPages().some((t) => pageQAs(t).length)
    $('btn-retells').classList.toggle('on', S.page === RT)
    const keptCount = S.qas.reduce((n, qa) => n + arr(qa.blocks).filter((b) => b && b.kept).length, 0)
    $('btn-models').hidden = keptCount === 0 && !S.modelsOpen
    renderBack()
  }
  function renderBack() {
    const mapOpen = !$('mapview').hidden
    const target = mapOpen ? '关上地图，回到刚才看的地方' : S.backStack.length ? '回到上一页' : S.page ? '回到「' + short(pageLabel(parentOf(S.page)) || '开头页', 16) + '」' : '回到 DSH 会话'
    $('btn-back').title = target
  }

  let layoutFrame = 0
  let resizeObserver = null
  const GAP = 10
  function layoutRail() {
    const rail = container.querySelector('#rail')
    const main = container.querySelector('#main')
    if (!rail || !main) return
    const cards = [...rail.querySelectorAll('.card')]
    for (const c of cards) { const b = c.querySelector('.card-body'); if (b) b.classList.toggle('clip', b.scrollHeight > b.clientHeight + 2) }
    if (!cards.length || getComputedStyle(cards[0]).position !== 'absolute') { rail.style.minHeight = ''; return }
    const base = rail.getBoundingClientRect().top
    const z = rail.currentCSSZoom || 1
    const items = cards.map((c) => {
      const a = main.querySelector('.cm[data-t="' + CSS.escape(c.dataset.t) + '"]') || main.querySelector('.qa[data-qa="' + CSS.escape(c.dataset.qa) + '"]')
      return { c, want: a ? (a.getBoundingClientRect().top - base) / z - 8 : 0, h: c.offsetHeight }
    }).sort((x, y) => x.want - y.want)
    const pos = items.map((x) => x.want)
    const k = items.findIndex((x) => x.c.dataset.t === S.active)
    if (k >= 0) for (let i = k - 1; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - items[i].h - GAP)
    for (let i = 0; i < items.length; i++) pos[i] = Math.max(pos[i], i ? pos[i - 1] + items[i - 1].h + GAP : 0)
    items.forEach((x, i) => { x.c.style.top = Math.round(pos[i]) + 'px' })
    const last = items.length - 1
    rail.style.minHeight = Math.ceil(pos[last] + items[last].h + 24) + 'px'
  }
  function ensureResizeObserver() {
    if (resizeObserver) return
    resizeObserver = new ResizeObserver(() => {
      if (!layoutFrame) layoutFrame = requestAnimationFrame(() => { layoutFrame = 0; layoutRail() })
    })
  }
  function applySteps(scope) {
    scope.querySelectorAll('.st').forEach((st) => {
      const k = st.dataset.key ? S.stepAt[st.dataset.key] : 0
      if (k || st.classList.contains('layer')) setStep(st, k || 0, true)
    })
  }
  function setStep(st, rawK, quiet) {
    const k = applyLearnStep(st, rawK)
    if (st.dataset.key) S.stepAt[st.dataset.key] = k
    if (!quiet) layoutRail()
  }
  const stepOf = (st) => [...st.querySelectorAll('.st-frame')].findIndex((f) => f.classList.contains('on'))
  function renderStream(scroll) {
    if (S.disposed) return
    const t = S.page
    const box = $('stream-scroll')
    const top = box.scrollTop
    const activeEl = document.activeElement
    let focusInfo = null
    if (activeEl && activeEl.classList && activeEl.classList.contains('card-input')) focusInfo = { key: activeEl.dataset.t, s: activeEl.selectionStart, e: activeEl.selectionEnd }
    const qs = pageQAs(t)
    let main = t === RT ? retellsHTML() : (t ? headHTML(t) : '') + streamHTML(t, qs)
    if (!main) main = emptyHTML()
    const notes = qs.flatMap((q) => notesOn(q.id))
    const trail = t ? trailHTML() : ''
    const oldToc = container.querySelector('#stream .toc')
    const tocTop = oldToc ? oldToc.scrollTop : 0
    $('stream').innerHTML = (S.qas.length || pendCount() ? '<nav class="toc" aria-label="目录">' + tocHTML() + '</nav>' : '') +
      '<div class="main" id="main">' + (trail ? '<nav class="trail inline" aria-label="这一页是怎么来的">' + trail + '</nav>' : '') + main + '</div><aside class="rail" id="rail" aria-label="备注">' + notes.map(cardHTML).join('') + '</aside>'
    const toc = container.querySelector('#stream .toc')
    if (toc) {
      toc.scrollTop = tocTop
      const nowEl = toc.querySelector('.toc-i.now')
      if (nowEl && S.tocPage !== t && toc.offsetParent) {
        if (nowEl.offsetTop < toc.scrollTop || nowEl.offsetTop > toc.scrollTop + toc.clientHeight - 60) toc.scrollTop = nowEl.offsetTop - 40
      }
      S.tocPage = t
    }
    fixDrawings($('stream'))
    applySteps($('stream'))
    for (const qa of qs) { applyMarks(qa); applyAnchors(qa) }
    container.querySelectorAll('.card-input').forEach((el) => { if (el.value) fit(el, 120) })
    if (focusInfo) {
      const el = container.querySelector('.card-input[data-t="' + CSS.escape(focusInfo.key) + '"]')
      if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(focusInfo.s, focusInfo.e) } catch { /* ignore */ } }
    }
    ensureResizeObserver()
    try {
      resizeObserver.disconnect()
      resizeObserver.observe($('main'))
      container.querySelectorAll('#rail .card').forEach((c) => resizeObserver.observe(c))
    } catch { /* ignore */ }
    layoutRail()
    box.scrollTop = scroll === true ? box.scrollHeight : top
    renderCrumbs()
    renderComposer()
  }
  function renderPendingThread(t) {
    const p = S.pendings[t]
    if (!p) return
    const boxes = container.querySelectorAll('.pending-box[data-pend-t="' + CSS.escape(t) + '"]')
    if (!boxes.length) { if (S.page === t) renderStream(); renderComposer(); return }
    const box = $('stream-scroll')
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80
    const inner = pendingInner(p)
    boxes.forEach((el) => {
      el.innerHTML = inner
      fixDrawings(el)
      applySteps(el)
      if (!el.closest('.card') && atBottom) box.scrollTop = box.scrollHeight
    })
    renderComposer()
  }
  function renderPendingStatus() {
    for (const p of pendList()) {
      container.querySelectorAll('[data-pend-status="' + CSS.escape(p.t) + '"]').forEach((el) => { el.textContent = statusText(p) })
    }
    renderComposer()
  }
  function renderNavState() {
    if (S.composing) { S.pendingUiRefresh = true; return }
    const old = container.querySelector('#stream .toc')
    if (old) {
      const top = old.scrollTop
      const tmp = document.createElement('div')
      tmp.innerHTML = '<nav class="toc" aria-label="目录">' + tocHTML() + '</nav>'
      const nav = tmp.firstChild
      old.replaceWith(nav)
      nav.scrollTop = top
    }
    renderCrumbs()
  }
  function fit(el, max) {
    el.style.height = 'auto'
    el.style.height = Math.min(max, el.scrollHeight + 2) + 'px'
  }
  function renderComposer() {
    if (S.composing) { S.pendingUiRefresh = true; return }
    if (S.page === RT) { $('ask-form').hidden = true; return }
    const p = S.pendings[S.page] || null
    const busy = !!p
    const others = pendList().filter((x) => x.t !== S.page)
    const off = !S.ready
    $('btn-send').disabled = busy || off
    $('btn-send').hidden = busy
    $('btn-stop').hidden = !busy
    $('ask-input').disabled = off
    const othersHtml = others.length ? '其它分支正在回答：' + others.slice(0, 4).map((x) => '<button type="button" class="run-jump" data-go="' + esc(x.t) + '" title="' + esc('正在回答：' + x.q + '（点击查看）') + '">● ' + esc(short(pageLabel(x.t) || x.q, 10)) + '</button>').join('') : ''
    const status = !S.ready ? (off ? '正在连接学习记录…' : '') : busy ? '回答中<span data-st-live></span>' + (others.length ? '<span style="margin-left:8px">其它在答：</span>' + others.slice(0, 4).map((x) => '<button type="button" class="run-jump" data-go="' + esc(x.t) + '">● ' + esc(short(pageLabel(x.t) || x.q, 10)) + '</button>').join('') : '') : others.length ? othersHtml : ''
    $('ask-status').innerHTML = status
    $('ask-status').hidden = !status
    updateLiveStatusText()
  }
  function updateLiveStatusText() {
    const p = S.pendings[S.page] || null
    container.querySelectorAll('[data-st-live]').forEach((el) => { el.textContent = p ? ' · ' + statusText(p) : '' })
  }
  let toastTimer = 0
  function toast(message, onClick) {
    const el = $('toast')
    el.textContent = message
    el.hidden = false
    el.classList.toggle('clickable', typeof onClick === 'function')
    el.onclick = typeof onClick === 'function' ? () => { el.hidden = true; clearTimeout(toastTimer); onClick() } : null
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { el.hidden = true }, onClick ? 6500 : 3600)
  }

  // ---------- map ----------
  function renderMap(keepPos) {
    const sc = $('map-scroll')
    const oldL = sc.scrollLeft
    const oldT = sc.scrollTop
    const BW = 240
    const GX = 48
    const HH = 40
    const RH = 46
    const MW = 170
    const MH = 30
    const GY = 14
    const R = 8
    const colX = (d) => d * (BW + GX)
    let html = ''
    let paths = ''
    let width = BW
    const block = (t, d, top, seen) => {
      seen = new Set(seen).add(t)
      const qs = pageQAs(t)
      const pendP = S.pendings[t] || null
      const rowCount = qs.length + (pendP ? 1 : 0)
      const x = colX(d)
      const headLabel = !t ? TOPIC.title : '「' + pageLabel(t) + '」'
      width = Math.max(width, x + BW)
      html += '<div class="mblock' + (t ? '' : ' mb-root') + (t === S.page ? ' cur' : '') + '" data-t="' + esc(t) + '"' + tagAttr(t) + ' style="left:' + x + 'px;top:' + top + 'px;width:' + BW + 'px">' +
        '<button type="button" class="mb-h" data-go="' + esc(t) + '" title="' + esc(headLabel) + '" style="height:' + HH + 'px"><span>' + (pendP ? '<span style="color:var(--accent)">● </span>' : '') + esc(short(headLabel, 28)) + '</span></button>' +
        qs.map((q) => '<button type="button" class="mb-q" data-go="' + esc(t) + '" data-qa="' + esc(q.id) + '" title="' + esc(q.q) + '" style="height:' + RH + 'px"><span>' + esc(q.q) + '</span></button>').join('') +
        (pendP ? '<button type="button" class="mb-q mb-pend" data-go="' + esc(t) + '" title="' + esc('正在回答：' + pendP.q) + '" style="height:' + RH + 'px"><span>' + esc('正在答：' + short(pendP.q, 28)) + '</span></button>' : '') + '</div>'
      if (t && headOf(t)) html += cpickHTML(t, 'mcpick').replace('<button ', '<button style="left:' + (x + BW - 26) + 'px;top:' + (top + (HH - 18) / 2) + 'px" ')
      let cursor = top
      qs.forEach((q, i) => {
        const kids = arr(q.qmarks).map((m, j) => ({ mark: m, i: j, w: 'q' }))
          .concat(arr(q.marks).map((m, j) => ({ at: m.start, mark: m, i: j, w: 'a' }))
            .concat(notesOn(q.id).filter((n) => pageQAs(n.t).length || S.pendings[n.t]).map((n) => ({ at: n.anchor.start, t: n.t })))
            .sort((p1, p2) => p1.at - p2.at))
        if (!kids.length) return
        const mid = top + HH + i * RH + RH / 2
        const kx = colX(d + 1)
        const tx = x + BW + GX / 2
        const ys = []
        for (const k of kids) {
          const off = k.mark ? MH / 2 : HH / 2
          const kt = Math.max(cursor, mid - off)
          let bottom
          if (k.mark) {
            html += '<button type="button" class="mn mmark" data-go="' + esc(t) + '" data-qa="' + esc(q.id) + '" data-mark="' + k.i + '" data-in="' + k.w + '" title="' + esc(k.mark.text) + '" style="left:' + kx + 'px;top:' + kt + 'px;width:' + MW + 'px;height:' + MH + 'px"><span>' + esc(short(k.mark.text, 40)) + '</span></button>'
            width = Math.max(width, kx + MW)
            bottom = kt + MH
          } else bottom = seen.has(k.t) ? kt + HH : block(k.t, d + 1, kt, seen)
          ys.push({ y: kt + off, k })
          cursor = bottom + GY
        }
        const last = ys[ys.length - 1].y
        paths += '<path d="M' + (x + BW) + ' ' + mid + ' H' + tx + (last > mid ? ' V' + (last - R) : '') + '"/>'
        for (const { y, k } of ys) {
          paths += '<path' + (k.mark ? ' class="pm"' : '') + ' data-from="' + esc(q.id) + '" data-to="' + esc(k.mark ? 'm:' + q.id + ':' + k.w + ':' + k.i : 't:' + k.t) + '" d="' +
            (y > mid ? 'M' + tx + ' ' + (y - R) + ' Q' + tx + ' ' + y + ',' + (tx + R) + ' ' + y : 'M' + tx + ' ' + y) + ' H' + kx + '"/>'
        }
      })
      return Math.max(top + HH + rowCount * RH, cursor - GY)
    }
    const height = block('', 0, 0, new Set())
    sc.innerHTML = (S.qas.length || pendCount())
      ? '<div class="mm" style="width:' + width + 'px;height:' + height + 'px"><svg width="' + width + '" height="' + height + '" aria-hidden="true">' + paths + '</svg>' + html + '</div>'
      : '<p class="hint">还没有问题。</p>'
    $('mapview').hidden = false
    renderBack()
    if (keepPos) { sc.scrollLeft = oldL; sc.scrollTop = oldT; return }
    const cur = sc.querySelector('.mblock.cur')
    if (cur) cur.scrollIntoView({ block: 'center', inline: 'center' })
  }
  function openMap() { hideBar(); closeColorPop(); renderMap(false) }
  function closeMap() { $('mapview').hidden = true; renderBack() }
  function openColorPop(btn, t) {
    const pop = $('cpop')
    const cur = colorOf(t)
    pop.innerHTML = TAGS.map(([k, name]) => '<button type="button" class="sw' + (k === cur ? ' on' : '') + '" data-tag="' + k + '" data-color="' + k + '" title="' + name + '" aria-label="' + name + '"></button>').join('') +
      (cur ? '<button type="button" class="sw-none" data-color="">不标</button>' : '')
    pop.hidden = false
    S.cpopT = t
    const r = btn.getBoundingClientRect()
    const w = pop.offsetWidth
    const h = pop.offsetHeight
    pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'
    pop.style.top = (r.bottom + 6 + h > window.innerHeight - 8 ? r.top - h - 6 : r.bottom + 6) + 'px'
  }
  function closeColorPop() { $('cpop').hidden = true; S.cpopT = null }
  function setColor(t, color) {
    const head = headOf(t)
    if (!head) return
    if (color) head.color = color
    else delete head.color
    S.localDirty.add(head.id)
    renderStream()
    if (!$('mapview').hidden) renderMap(true)
    void saveQA(head)
  }
  // ---------- navigation ----------
  const scrollMemo = {}
  function renderBackTitle() { renderBack() }
  function enter(t, retell) {
    const next = t || ''
    if (S.page !== next) {
      S.drafts[S.page] = $('ask-input').value
      $('ask-input').value = S.drafts[next] || ''
      autosize()
    }
    S.page = next
    if (S.draft && S.draft.t !== S.page && !S.pendings[S.draft.t]) S.draft = null
    if (retell && !pageQAs(S.page).length) S.draft = { t: S.page, retell: { qa: retell } }
    if (retell && S.page && !S.drafts[S.page]) { /* draft page has its own input */ }
    S.active = null
  }
  function navigate(t, opt) {
    opt = opt || {}
    const to = t || ''
    hideBar()
    closeColorPop()
    if (to === S.page && !opt.qa && !opt.note && opt.mark == null && opt.retell == null) { closeMap(); return }
    if (!opt.noHistory) {
      S.backStack.push({ page: S.page, y: $('stream-scroll').scrollTop })
      if (S.backStack.length > 80) S.backStack.shift()
    }
    if (!opt.noHistory) scrollMemo[S.page] = $('stream-scroll').scrollTop
    enter(to, opt.retell)
    show(opt)
  }
  function show(opt) {
    opt = opt || {}
    if (opt.note) S.active = opt.note
    renderStream()
    const box = $('stream-scroll')
    const hl = opt.qa && opt.mark != null ? container.querySelector('#qa-' + CSS.escape(opt.qa) + ' ' + (opt.in === 'q' ? '.q' : '.a') + ' .hl[data-m="' + opt.mark + '"]') : null
    const keepButton = opt.qa && opt.fig != null ? container.querySelector('#qa-' + CSS.escape(opt.qa) + ' [data-keep][data-i="' + opt.fig + '"]') : null
    const fig = keepButton ? keepButton.closest('.view-fig') : null
    const el = hl || fig || (opt.qa ? $('qa-' + opt.qa) : opt.note ? container.querySelector('#main .cm[data-t="' + CSS.escape(opt.note) + '"]') : null)
    if (el) {
      el.scrollIntoView({ block: opt.note || hl ? 'center' : 'start' })
      const focus = hl ? (hl.namespaceURI === SVG_NS ? hl.closest('.view-fig') : hl) : fig || (opt.qa ? el.querySelector('.a') : el)
      if (focus) { focus.classList.remove('flash'); void focus.offsetWidth; focus.classList.add('flash') }
    } else {
      const def = (S.page || S.qas.length) ? 0 : box.scrollHeight
      box.scrollTop = scrollMemo[S.page] != null ? scrollMemo[S.page] : def
    }
    layoutRail()
  }
  function goBack() {
    if (!$('mapview').hidden) { closeMap(); return }
    if (S.backStack.length) {
      const item = S.backStack.pop()
      enter(item.page)
      renderStream()
      $('stream-scroll').scrollTop = item.y || 0
      layoutRail()
      return
    }
    if (S.page) {
      const current = S.page
      const parent = parentOf(current)
      enter(parent)
      show(anchorOf(current) || retellOf(current) ? { note: current } : {})
      return
    }
    if (typeof options.onClose === 'function') options.onClose()
  }
  function autosize() {
    if ($('ask-form').hidden) return
    const el = $('ask-input')
    el.style.height = 'auto'
    const height = el.scrollHeight
    el.style.height = height > 0 ? Math.min(160, height + 2) + 'px' : ''
  }
  function activate(t) {
    S.active = t || null
    container.querySelectorAll('#rail .card').forEach((c) => c.classList.toggle('on', c.dataset.t === S.active))
    container.querySelectorAll('#main .cm').forEach((s) => s.classList.toggle('on', s.dataset.t === S.active))
    layoutRail()
  }
  function dropDraft() {
    const d = S.draft
    if (!d || d.retell || (S.inputs[d.t] || '').trim() || S.pendings[d.t]) return false
    S.draft = null
    if (S.active === d.t) S.active = null
    renderStream()
    return true
  }

  // ---------- persistence ----------
  async function saveQA(qa) {
    if (!qa) return false
    const patch = {}
    patch.marks = qa.marks || []
    patch.qmarks = qa.qmarks || []
    patch.color = qa.color || ''
    const send = () => postJson('/qa/update', { sessionId, id: qa.id, patch })
    try {
      await send()
      if (qaById(qa.id) === qa) S.localDirty.delete(qa.id)
      return true
    } catch {
      try {
        await sleep(400)
        await send()
        if (qaById(qa.id) === qa) S.localDirty.delete(qa.id)
        return true
      } catch {
        toast('没能保存，稍后再试。')
        S.localDirty.delete(qa.id)
        void pollState(false, true)
        return false
      }
    }
  }
  let delArm = null
  let delTimer = 0
  function showArm() {
    container.querySelectorAll('[data-del]').forEach((b) => { b.classList.toggle('arm', b.dataset.del === delArm); b.textContent = delLabel(b.dataset.del) })
    container.querySelectorAll('[data-delq]').forEach((b) => {
      const on = b.dataset.delq === delArm
      b.classList.toggle('arm', on)
      const n = notesOn(b.dataset.delq).length
      b.dataset.tip = on ? (n ? '连 ' + n + ' 条备注一起删' : '再点一下删除') : '删除这条回答'
    })
  }
  function disarmDelete() {
    clearTimeout(delTimer)
    if (delArm == null) return
    delArm = null
    showArm()
  }
  function armDelete(t) {
    clearTimeout(delTimer)
    delArm = t
    showArm()
    delTimer = setTimeout(disarmDelete, 5000)
  }
  async function deleteIds(ids) {
    const result = await postJson('/qa/delete', { sessionId, ids })
    await refreshUndo()
    return result
  }
  async function deleteNote(t) {
    disarmDelete()
    const threads = notePages(t)
    if (pendList().some((p) => threads.includes(p.t))) { toast('这条分支里还在回答，等它答完再删。'); return }
    const gone = S.qas.filter((q) => threads.includes(pageOf(q)))
    if (threads.includes(S.page)) navigate(parentOf(t))
    S.backStack = S.backStack.filter((item) => !threads.includes(item.page))
    S.qas = S.qas.filter((q) => !gone.includes(q))
    for (const q of gone) S.localDirty.delete(q.id)
    if (S.draft && threads.includes(S.draft.t)) S.draft = null
    if (threads.includes(S.active)) S.active = null
    for (const x of threads) delete S.inputs[x]
    if (!threads.includes(S.page)) renderStream()
    try {
      await deleteIds(gone.map((q) => q.id))
      void pollState(false, true)
    } catch {
      toast('没能删除，稍后再试。')
      void pollState(false, true)
    }
  }
  async function deleteQA(id) {
    disarmDelete()
    const qa = qaById(id)
    if (!qa) return
    const t = pageOf(qa)
    const threads = qa.anchor ? notePages(t) : []
    for (const n of notesOn(id)) for (const x of notePages(n.t)) if (!threads.includes(x)) threads.push(x)
    if (pendList().some((p) => p.t === t || threads.includes(p.t))) { toast('这一页有回答还在写，等它答完再删。'); return }
    const ids = new Set([id])
    for (const x of threads) for (const q of pageQAs(x)) ids.add(q.id)
    const gone = S.qas.filter((q) => ids.has(q.id))
    for (const q of gone) S.localDirty.delete(q.id)
    if (threads.includes(S.page)) navigate(parentOf(t))
    S.backStack = S.backStack.filter((item) => !threads.includes(item.page))
    S.qas = S.qas.filter((q) => !gone.includes(q))
    if (S.draft && ids.has(S.draft.t)) S.draft = null
    if (threads.includes(S.active)) S.active = null
    for (const x of threads) delete S.inputs[x]
    if (!threads.includes(S.page)) renderStream()
    try {
      await deleteIds(gone.map((q) => q.id))
      void pollState(false, true)
    } catch {
      toast('没能删除，稍后再试。')
      void pollState(false, true)
    }
  }
  function renderUndo() {
    const el = $('undo')
    const n = S.undoFiles.length
    el.hidden = !n
    el.innerHTML = n ? '<span>删掉了 ' + n + ' 条，还能撤回</span><button type="button" data-undo>撤回删除</button>' : ''
  }
  async function refreshUndo() {
    try {
      const result = await apiCall('/undo?sessionId=' + encodeURIComponent(sessionId))
      S.undoFiles = Array.from({ length: Number(result.count) || 0 }, (_, i) => ({ index: i }))
    } catch { S.undoFiles = [] }
    renderUndo()
  }
  async function undoDelete() {
    try {
      await postJson('/undo', { sessionId })
      await refreshUndo()
      await pollState()
      toast('已撤回')
    } catch {
      toast('撤回失败，稍后再试。')
      await refreshUndo()
    }
  }
  function openRetell(qaId) {
    hideBar()
    const threads = retellsOf(qaId)
    if (threads.length) { navigate(threads[0]); return }
    if (S.draft && S.draft.retell && S.draft.retell.qa === qaId) { navigate(S.draft.t); return }
    navigate(newId(), { retell: qaId })
    if (!$('ask-input').disabled) $('ask-input').focus({ preventScroll: true })
  }
  async function toggleKeep(qaId, index) {
    const qa = qaById(qaId)
    const block = qa && arr(qa.blocks)[index]
    if (!block) return
    const on = !block.kept
    if (on) block.kept = now()
    else delete block.kept
    S.localDirty.add(qa.id)
    renderStream()
    try {
      await postJson('/qa/kept', { sessionId, id: qaId, index, kept: on })
      S.localDirty.delete(qa.id)
      renderCrumbs()
    } catch {
      toast('没能保存这个思维模型，稍后再试。')
      if (on) delete block.kept
      else block.kept = now()
      S.localDirty.delete(qa.id)
      renderStream()
      void pollState(false, true)
    }
  }

  // ---------- modal panels ----------
  function closePanel() {
    S.modalKind = null
    S.modelsOpen = false
    $('modal').hidden = true
    renderCrumbs()
  }
  function openModal(kind, title, bodyHTML) {
    S.modalKind = kind
    $('modal-title').textContent = title
    $('modal-body').innerHTML = bodyHTML
    $('modal').hidden = false
  }
  async function openFile(name) {
    try {
      const result = await apiCall('/file?sessionId=' + encodeURIComponent(sessionId) + '&name=' + encodeURIComponent(name))
      openModal('file', name, /\.(md|markdown)$/i.test(name) ? '<div class="md">' + md(result.text) + '</div>' : '<pre class="raw">' + esc(result.text) + '</pre>')
    } catch { toast('打不开这个文件。') }
  }
  function openModels() {
    hideBar()
    closeColorPop()
    const items = []
    for (const qa of S.qas) {
      arr(qa.blocks).forEach((block, index) => {
        if (block && block.t === 'view' && block.kept) items.push({ qa, block, index })
      })
    }
    if (!items.length) { toast('还没有收进思维模型的图。在复述页里点图右上角的书签，就能收进来。'); return }
    S.modelsOpen = true
    const cards = items.map((item) => '<button type="button" class="ws-model-card" data-go="' + esc(pageOf(item.qa)) + '" data-qa="' + esc(item.qa.id) + '" data-fig="' + item.index + '"><h3>' + esc(short(item.block.title || '未命名图', 40)) + '</h3><small>' + esc(short(item.qa.q, 48)) + '</small>' + viewHTML(item.block) + '</button>').join('')
    openModal('models', '思维模型', '<div class="ws-models-grid">' + cards + '</div>')
    renderCrumbs()
  }
  function openRenameTopic() {
    openModal('rename', '重命名项目', '<form id="rename-form"><input id="rename-input" class="rename-input" type="text" maxlength="80" autocomplete="off" value="' + esc(TOPIC.title || '') + '" aria-label="项目名称"><p class="hint" id="rename-err" hidden></p><div class="rename-actions"><button type="button" class="btn" id="rename-cancel">取消</button><button type="submit" class="btn primary" id="rename-save">保存</button></div></form>')
    const input = $('rename-input')
    input.focus()
    input.select()
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.preventDefault() })
    $('rename-cancel').addEventListener('click', closePanel)
    $('rename-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const title = input.value.replace(/[\x00-\x1f]+/g, ' ').trim()
      const err = $('rename-err')
      const showErr = (message) => { err.textContent = message; err.hidden = false; input.focus() }
      if (!title) return showErr('名字不能为空。')
      if (title.length > 80) return showErr('名字最多 80 个字。')
      if (title === TOPIC.title) { closePanel(); return }
      const saveBtn = $('rename-save')
      saveBtn.disabled = true
      try {
        const result = await postJson('/title', { sessionId, title })
        TOPIC.title = result.title || title
        closePanel()
        renderStream()
        toast('项目已改名为「' + short(TOPIC.title, 24) + '」')
      } catch {
        saveBtn.disabled = false
        showErr('没改成，再试一次。')
      }
    })
  }
  // ---------- ask / stop / restore ----------
  function dropPending(p) {
    if (p && S.pendings[p.t] === p) delete S.pendings[p.t]
  }
  function returnQuestionToDraft(p) {
    if (!p || p.draftReturned) return
    p.draftReturned = true
    if (p.card) S.inputs[p.t] = p.q
    else {
      S.drafts[p.t] = p.q
      if (p.t === S.page) { $('ask-input').value = p.q; autosize() }
    }
  }
  function adoptQa(qa) {
    if (!qa) return
    const index = S.qas.findIndex((item) => item.id === qa.id)
    if (index >= 0) S.qas[index] = qa
    else S.qas.push(qa)
    S.qas.sort((a, b) => String(a.at).localeCompare(String(b.at)))
    S.localDirty.delete(qa.id)
  }
  function remapPendingSteps(p, qaId) {
    const prefix = p.stepKey || ('p:' + (p.t || 'root') + ':')
    for (const key of Object.keys(S.stepAt)) if (key.startsWith(prefix)) { S.stepAt[qaId + ':' + key.slice(prefix.length)] = S.stepAt[key]; delete S.stepAt[key] }
  }
  async function askSample(question, opts) {
    opts = opts || {}
    const signal = opts.signal
    const aborted = () => !!(signal && signal.aborted)
    const fail = (code, extra) => Object.assign(new Error(code), { code }, extra || {})
    const meta = opts.meta || {}
    let response
    try {
      response = await postJson('/ask', {
        sessionId,
        id: opts.id,
        q: meta.q || question,
        thread: meta.thread || '',
        anchor: meta.anchor || null,
        retell: meta.retell || null,
        card: !!meta.card,
      }, { signal })
    } catch (error) {
      if (aborted()) throw fail('cancelled')
      const code = error.code || (error.status === 429 ? 'busy' : 'upstream_error')
      throw fail(code, { serverEnd: true, message: error.message })
    }
    const created = response && response.qa
    if (!created) throw fail('upstream_error', { serverEnd: true })
    let text = created.streamText || ''
    if (opts.onText) opts.onText({ text })
    for (;;) {
      if (aborted()) throw fail('cancelled')
      await sleep(180)
      if (aborted()) throw fail('cancelled')
      let state
      try { state = await apiCall('/state?sessionId=' + encodeURIComponent(sessionId)) } catch { continue }
      const project = state && state.project
      const found = project && project.qas.find((qa) => qa.id === created.id)
      if (found) {
        if (found.pending) {
          const nextText = found.streamText || ''
          if (nextText !== text) { text = nextText; if (opts.onText) opts.onText({ text }) }
          if (opts.onStatus) opts.onStatus(found.status === 'queued' ? '排队中' : '', false)
          continue
        }
        return { qa: found }
      }
      const failure = state && state.failures && state.failures[created.id]
      if (failure) throw fail(failure.code || 'upstream_error', { serverEnd: true, message: failure.message })
      if (aborted()) throw fail('cancelled')
      // A cancelled request is removed by the host; treat a missing row as failure.
      throw fail('upstream_error', { serverEnd: true })
    }
  }
  async function ask(question, opt) {
    opt = opt || {}
    const t = opt.t != null ? opt.t : S.page
    question = String(question || '').trim()
    if (!question || !S.ready) return false
    if (S.pendings[t]) { toast('这一页已经有问题在回答，等它答完再接着问。'); return false }
    const draft = S.draft && S.draft.t === t ? S.draft : null
    const qaId = newId()
    const p = {
      id: qaId,
      q: question,
      t,
      anchor: opt.anchor || (draft ? draft.anchor : null),
      retell: draft && !pageQAs(t).length ? draft.retell || null : null,
      card: !!opt.card,
      text: '',
      status: '',
      started: Date.now(),
      ctl: new AbortController(),
      stepKey: 'p:' + (t || 'root') + ':' + qaId + ':',
      restored: false,
      cancelRequested: false,
      draftReturned: false,
    }
    S.pendings[t] = p
    delete S.drafts[t]
    if (p.card) { delete S.inputs[t]; if (t === S.page) S.active = t }
    else if (t === S.page) { $('ask-input').value = ''; autosize() }
    renderStream(t === S.page && !p.card)
    renderComposer()
    renderNavState()
    if (!$('mapview').hidden) renderMap(true)
    const tick = setInterval(renderPendingStatus, 1000)
    try {
      const result = await S.sample(question, {
        id: qaId,
        meta: { q: question, thread: t, anchor: p.anchor, retell: p.retell, card: p.card },
        signal: p.ctl.signal,
        onText: ({ text }) => {
          p.text = text
          p.status = ''
          if (S.pendings[p.t] === p) renderPendingThread(p.t)
        },
        onStatus: (status) => {
          p.status = status
          if (S.pendings[p.t] === p) renderPendingStatus()
        },
      })
      dropPending(p)
      if (result && result.qa) {
        remapPendingSteps(p, result.qa.id)
        adoptQa(result.qa)
        if (S.draft && S.draft.t === p.t) S.draft = null
        refreshUndo()
        if (p.t !== S.page) toast('「' + short(pageLabel(p.t) || p.q, 20) + '」已答完，点击查看', () => navigate(p.t))
      }
      scheduleStreamRender()
      renderComposer()
      renderNavState()
      if (!$('mapview').hidden) renderMap(true)
    } catch (error) {
      const code = error.code || 'upstream_error'
      dropPending(p)
      returnQuestionToDraft(p)
      scheduleStreamRender()
      renderComposer()
      renderNavState()
      if (!$('mapview').hidden) renderMap(true)
      if (code === 'cancelled') { if (p.cancelRequested) toast('已停止，问题已放回输入框。') }
      else toast(ERR[code] || ERR.upstream_error)
      void pollState()
    } finally {
      clearInterval(tick)
      renderComposer()
    }
    return true
  }
  function cancelPending(p) {
    if (!p || S.pendings[p.t] !== p) return
    p.cancelRequested = true
    try { p.ctl.abort() } catch { /* ignore */ }
    postJson('/cancel', { sessionId, id: p.id }).catch(() => {})
    if (p.restored) {
      dropPending(p)
      returnQuestionToDraft(p)
      scheduleStreamRender()
      renderComposer()
      renderNavState()
      toast('已停止，问题已放回输入框。')
    }
  }
  function syncServerRuns(runs, hasSavedQa) {
    const list = arr(runs)
    const byId = new Map(list.map((run) => [run.id, run]))
    let changed = false
    for (const run of list) {
      if (run.card && run.anchor && !S.draft && !pageQAs(run.t).length) { S.draft = { t: run.t, anchor: run.anchor }; changed = true }
    }
    for (const p of pendList()) {
      if (!p.restored) continue
      const run = byId.get(p.id)
      if (run) {
        if (p.text !== (run.text || '') || p.status !== (run.status || '')) { p.text = run.text || ''; p.status = run.status || ''; renderPendingThread(p.t) }
        p.started = run.started || p.started
      } else {
        dropPending(p)
        changed = true
        if (!hasSavedQa(p.id) && !p.draftReturned) {
          returnQuestionToDraft(p)
          if (!p.cancelRequested) toast('「' + short(p.q, 18) + '」没有答成，原问题已放回输入框。')
        }
        if (S.draft && S.draft.t === p.t && pageQAs(p.t).length) S.draft = null
      }
    }
    for (const run of list) {
      if (pendList().some((p) => p.id === run.id)) continue
      if (qaById(run.id) || S.pendings[run.t]) continue
      S.pendings[run.t] = {
        id: run.id,
        q: run.q,
        t: run.t,
        anchor: run.anchor || null,
        retell: run.retell || null,
        card: !!run.card,
        text: run.text || '',
        status: run.status || '',
        started: run.started || Date.now(),
        stepKey: 's:' + run.id + ':',
        ctl: { abort() {} },
        restored: true,
        cancelRequested: false,
        draftReturned: false,
      }
      changed = true
    }
    if (changed) {
      scheduleStreamRender()
      renderNavState()
      if (!$('mapview').hidden) renderMap(true)
    }
    renderComposer()
  }

  // ---------- polling ----------
  let polling = false
  async function pollState(initial, force) {
    if (polling || S.disposed) return
    polling = true
    try {
      const state = await apiCall('/state?sessionId=' + encodeURIComponent(sessionId))
      if (S.disposed) return
      S.failed = state.failures || {}
      const project = state.project
      if (!project) {
        if (initial) { S.ready = true; renderStream(); renderComposer() }
        return
      }
      const titleChanged = project.title && project.title !== TOPIC.title
      if (titleChanged) TOPIC.title = project.title
      const docs = arr(project.qas).filter((qa) => !qa.pending).sort((a, b) => String(a.at).localeCompare(String(b.at)))
      const pendingDocs = arr(project.qas).filter((qa) => qa.pending)
      const updatedAt = project.updatedAt || ''
      const dataChanged = !!initial || !!force || updatedAt !== S.lastUpdatedAt || titleChanged
      if (dataChanged) {
        const byId = new Map(docs.map((qa) => [qa.id, qa]))
        const merged = []
        for (const doc of docs) merged.push(S.localDirty.has(doc.id) && qaById(doc.id) ? qaById(doc.id) : doc)
        for (const qa of S.qas) if (S.localDirty.has(qa.id) && !byId.has(qa.id)) merged.push(qa)
        merged.sort((a, b) => String(a.at).localeCompare(String(b.at)))
        S.qas = merged
        S.lastUpdatedAt = updatedAt
      }
      const runs = pendingDocs.map((qa) => ({
        id: qa.id,
        q: qa.q,
        t: qa.thread || '',
        anchor: qa.anchor || null,
        retell: qa.retell || null,
        card: !!qa.card,
        text: qa.streamText || '',
        status: qa.status === 'queued' ? '排队中' : '',
        started: Date.parse(qa.at) || Date.now(),
      }))
      const count = Number(project.trashCount) || 0
      const undoChanged = count !== S.undoFiles.length
      if (undoChanged) {
        S.undoFiles = Array.from({ length: count }, (_, i) => ({ index: i }))
        renderUndo()
      }
      S.lastTrashCount = count
      syncServerRuns(runs, (id) => docs.some((qa) => qa.id === id))
      if (initial) {
        S.ready = true
        if (S.draft && pageQAs(S.draft.t).length) S.draft = null
        renderStream()
        renderCrumbs()
        if (options.initialMap) openMap()
      } else if (dataChanged || titleChanged || undoChanged) {
        if (S.composing) {
          S.pendingUiRefresh = true
          if (dataChanged || titleChanged) S.streamDirty = true
        } else {
          if (dataChanged || titleChanged) scheduleStreamRender()
          renderComposer()
          renderNavState()
          if (!$('mapview').hidden) renderMap(true)
        }
      }
    } catch {
      if (initial) { S.ready = true; renderStream(); renderComposer(); toast('读取学习记录失败，请稍后再试。') }
    } finally {
      polling = false
    }
  }

  // ---------- events ----------
  function closeAnyPopups() {
    hideBar()
    closeColorPop()
    disarmDelete()
  }
  function onClick(event) {
    const target = event.target
    if (!(target instanceof Element)) return
    if (!target.closest('#selbar') && !target.closest('#main .hl')) hideBar()
    if (target.closest('#cpop [data-color]')) {
      const sw = target.closest('[data-color]')
      setColor(S.cpopT, sw.dataset.color)
      closeColorPop()
      return
    }
    if (target.closest('#selbar [data-sb]')) {
      barAction(target.closest('[data-sb]').dataset.sb)
      return
    }
    if (target.closest('[data-undo]')) { void undoDelete(); return }
    const delq = target.closest('[data-delq]')
    if (delq) { if (delq.dataset.delq === delArm) void deleteQA(delq.dataset.delq); else armDelete(delq.dataset.delq); return }
    const del = target.closest('[data-del]')
    if (del) { if (del.dataset.del === delArm) void deleteNote(del.dataset.del); else armDelete(del.dataset.del); return }
    disarmDelete()
    const stButton = target.closest('[data-stmove], [data-stgo]')
    if (stButton) {
      const st = stButton.closest('.st')
      if (!st) return
      setStep(st, stButton.dataset.stgo != null ? +stButton.dataset.stgo : stepOf(st) + +stButton.dataset.stmove)
      return
    }
    const cp = target.closest('[data-cpick]')
    if (cp) { openColorPop(cp, cp.dataset.cpick); return }
    if (!$('cpop').hidden && !target.closest('#cpop')) closeColorPop()
    const rtb = target.closest('[data-retell]')
    if (rtb) { openRetell(rtb.dataset.retell); return }
    const keep = target.closest('[data-keep]')
    if (keep) { void toggleKeep(keep.dataset.keep, +keep.dataset.i); return }
    const goqa = target.closest('[data-goqa]')
    if (goqa) {
      const src = qaById(goqa.dataset.goqa)
      if (src) navigate(pageOf(src), { qa: src.id })
      return
    }
    const go = target.closest('[data-go]')
    if (go) {
      closeMap()
      if (!$('modal').hidden) closePanel()
      const opt = {}
      if (go.dataset.qa) opt.qa = go.dataset.qa
      if (go.dataset.mark != null) opt.mark = +go.dataset.mark
      if (go.dataset.in) opt.in = go.dataset.in
      if (go.dataset.fig != null) opt.fig = +go.dataset.fig
      navigate(go.dataset.go, opt)
      return
    }
    if (target.closest('[data-rename-topic]')) { openRenameTopic(); return }
    const starter = target.closest('[data-starter-suggest]')
    if (starter) { void ask(starter.dataset.starterSuggest); return }
    const file = target.closest('[data-file]')
    if (file) { void openFile(file.dataset.file); return }
    const back = target.closest('[data-back]')
    if (back) { navigate(parentOf(back.dataset.back), { note: back.dataset.back }); return }
    if (target.closest('[data-cancel]')) { if (S.draft) delete S.inputs[S.draft.t]; dropDraft(); return }
    const cancelCard = target.closest('[data-cancel-card]')
    if (cancelCard) {
      const pending = S.pendings[cancelCard.dataset.cancelCard]
      if (pending) cancelPending(pending)
      return
    }
    const card = target.closest('#rail .card')
    if (card) {
      const t = card.dataset.t
      if (pageQAs(t).length && !target.closest('textarea, button') && window.getSelection().isCollapsed) { navigate(t); return }
      if (S.draft && S.draft.t !== t) dropDraft()
      if (S.active !== t) activate(t)
      return
    }
    if (!window.getSelection().isCollapsed) return
    const cm = target.closest('#main .cm')
    if (cm) {
      if (S.draft && S.draft.t !== cm.dataset.t) dropDraft()
      activate(cm.dataset.t)
      return
    }
    const mark = target.closest('#main .hl')
    if (mark) {
      const qaEl = mark.closest('.qa')
      const qa = qaEl && qaById(qaEl.dataset.qa)
      const w = mark.dataset.in === 'q' ? 'q' : 'a'
      const index = +mark.dataset.m
      const m = qa && arr(qa[marksKey(w)])[index]
      if (m) {
        const rootNode = w === 'q' ? questionOf(qa) : answerOf(qa)
        showBar({ qa, in: w, mark: index, start: m.start, end: m.end, full: rootNode ? rootNode.textContent : '' }, mark.getBoundingClientRect())
      }
      return
    }
    if (target.closest('#stream')) { if (!dropDraft()) activate(null) }
    if (!$('cpop').hidden) closeColorPop()
  }
  function onMouseUp(event) {
    const target = event.target
    if (target instanceof Element && bar.contains(target)) return
    if (target instanceof Element && target.closest('#main .hl') && window.getSelection().isCollapsed) return
    setTimeout(checkSelection, 0)
  }
  function onKeyDown(event) {
    if (event.isComposing || event.keyCode === 229) return
    const target = event.target
    const cardInput = target instanceof Element ? target.closest('.card-input') : null
    if (cardInput) {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault()
        void ask(cardInput.value, { t: cardInput.dataset.t, card: true })
      } else if (event.key === 'Escape') {
        cardInput.blur()
        if (!dropDraft()) activate(null)
      }
      return
    }
    if (target instanceof Element && target.id === 'ask-input') {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault()
        void ask($('ask-input').value)
      }
    }
    if (event.key === 'Escape') {
      closePanel()
      hideBar()
      closeColorPop()
      if (!$('mapview').hidden) closeMap()
    }
  }
  function onKeyUp(event) {
    if (event.shiftKey || event.key === 'Shift') checkSelection()
  }
  function onInput(event) {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.classList.contains('card-input')) {
      S.inputs[target.dataset.t] = target.value
      if (!S.composing) fit(target, 120)
    } else if (target.id === 'ask-input') {
      S.drafts[S.page] = target.value
      if (!S.composing) autosize()
    }
  }
  let composeTimer = 0
  function flushDeferredUi() {
    if (S.disposed || S.composing) return
    if (!S.streamDirty && !S.pendingUiRefresh) return
    const selection = window.getSelection()
    const selecting = !!(selection && !selection.isCollapsed && selection.rangeCount)
    if (S.streamDirty && selecting) return
    const needStream = S.streamDirty
    S.streamDirty = false
    S.pendingUiRefresh = false
    if (needStream) renderStream()
    else renderNavState()
    renderComposer()
    if (!$('mapview').hidden) renderMap(true)
    autosize()
    const active = document.activeElement
    if (active && active.classList && active.classList.contains('card-input')) fit(active, 120)
  }
  function onCompositionStart() {
    S.composing = true
    clearTimeout(composeTimer)
  }
  function onCompositionEnd() {
    S.composing = false
    clearTimeout(composeTimer)
    composeTimer = setTimeout(flushDeferredUi, 40)
  }
  function onChange(event) {
    const target = event.target
    if (target instanceof Element && target.id === 'page-jump') {
      if (target.value !== S.page) navigate(target.value)
      else renderCrumbs()
    }
  }
  function onScrollCapture(event) {
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.id === 'stream-scroll') {
      if (!$('cpop').hidden) closeColorPop()
      if (bar.hidden) return
      if (SB && SB.mark != null && window.getSelection().isCollapsed) {
        const mk = container.querySelector('#qa-' + CSS.escape(SB.qa.id) + ' ' + (SB.in === 'q' ? '.q' : '.a') + ' .hl[data-m="' + SB.mark + '"]')
        if (mk) showBar(SB, mk.getBoundingClientRect())
        else hideBar()
        return
      }
      checkSelection()
    } else if (target.id === 'map-scroll') closeColorPop()
  }
  function onSelectionChange() {
    if (S.composing) return
    clearTimeout(selResumeTimer)
    selResumeTimer = setTimeout(() => {
      if (S.disposed) return
      if (S.streamDirty) {
        const selection = window.getSelection()
        if (!selection || selection.isCollapsed || !selection.rangeCount) {
          S.streamDirty = false
          renderStream()
          renderComposer()
        }
      }
    }, 180)
  }
  const swallow = (event) => event.stopPropagation()
  const guardClick = (event) => { onClick(event); event.stopPropagation() }
  const guardMouseUp = (event) => { onMouseUp(event); event.stopPropagation() }
  const guardKeyDown = (event) => { onKeyDown(event); event.stopPropagation() }
  const guardKeyUp = (event) => { onKeyUp(event); event.stopPropagation() }
  const guardInput = (event) => { onInput(event); event.stopPropagation() }
  const guardChange = (event) => { onChange(event); event.stopPropagation() }
  const guardCompositionStart = (event) => { onCompositionStart(); event.stopPropagation() }
  const guardCompositionEnd = (event) => { onCompositionEnd(); event.stopPropagation() }
  const guardMouseDown = (event) => {
    const target = event.target
    if (target instanceof Element && bar.contains(target)) event.preventDefault()
    event.stopPropagation()
  }
  const listeners = [
    ['click', guardClick],
    ['mouseup', guardMouseUp],
    ['mousedown', guardMouseDown],
    ['keydown', guardKeyDown],
    ['keyup', guardKeyUp],
    ['input', guardInput],
    ['change', guardChange],
    ['compositionstart', guardCompositionStart],
    ['compositionend', guardCompositionEnd],
  ]
  for (const [name, fn] of listeners) root.addEventListener(name, fn)
  root.addEventListener('scroll', onScrollCapture, true)
  root.addEventListener('contextmenu', (event) => { if (event.target instanceof Element && event.target.closest('#map-scroll')) event.preventDefault() })
  document.addEventListener('selectionchange', onSelectionChange)

  $('btn-close-ws').addEventListener('click', () => { if (typeof options.onClose === 'function') options.onClose() })
  $('btn-back').addEventListener('click', goBack)
  $('btn-map').addEventListener('click', openMap)
  $('map-close').addEventListener('click', closeMap)
  $('btn-models').addEventListener('click', openModels)
  $('btn-rename').addEventListener('click', openRenameTopic)
  $('btn-stop').addEventListener('click', () => { const p = S.pendings[S.page]; if (p) cancelPending(p) })
  $('ask-form').addEventListener('submit', (event) => { event.preventDefault(); void ask($('ask-input').value) })
  $('modal-close').addEventListener('click', closePanel)
  $('modal').addEventListener('click', (event) => { if (event.target === $('modal')) closePanel() })
  bar.addEventListener('mousedown', (event) => event.preventDefault())
  // Right-button drag pans the map, as in the original page.
  {
    const sc = $('map-scroll')
    let pan = null
    sc.addEventListener('pointerdown', (event) => {
      if (event.button !== 2) return
      event.preventDefault()
      pan = { x: event.clientX, y: event.clientY, left: sc.scrollLeft, top: sc.scrollTop }
      sc.classList.add('panning')
      try { sc.setPointerCapture(event.pointerId) } catch { /* ignore */ }
      event.stopPropagation()
    })
    sc.addEventListener('pointermove', (event) => {
      if (!pan) return
      if (!(event.buttons & 2)) { pan = null; sc.classList.remove('panning'); return }
      sc.scrollLeft = pan.left - (event.clientX - pan.x)
      sc.scrollTop = pan.top - (event.clientY - pan.y)
    })
    const stop = () => { pan = null; sc.classList.remove('panning') }
    sc.addEventListener('pointerup', stop)
    sc.addEventListener('pointercancel', stop)
  }

  // ---------- boot ----------
  S.sample = askSample
  renderCrumbs()
  renderComposer()
  refreshUndo()
  void pollState(true)
  S.pollTimer = setInterval(() => { if (!document.hidden && !S.disposed) void pollState(false) }, 650)

  function destroy() {
    if (S.disposed) return
    S.disposed = true
    clearInterval(S.pollTimer)
    clearTimeout(toastTimer)
    clearTimeout(delTimer)
    clearTimeout(selResumeTimer)
    clearTimeout(composeTimer)
    if (layoutFrame) cancelAnimationFrame(layoutFrame)
    if (resizeObserver) { try { resizeObserver.disconnect() } catch { /* ignore */ } }
    document.removeEventListener('selectionchange', onSelectionChange)
    for (const [name, fn] of listeners) root.removeEventListener(name, fn)
    root.removeEventListener('scroll', onScrollCapture, true)
    bar.removeEventListener('mousedown', swallow)
    container.innerHTML = ''
    container.className = ''
  }
  return { destroy, openMap, closeMap, refresh: () => pollState(false) }
}

// Shared figure renderers used by both mountLearnWorkspace and native chat learn-view fences.
function createLearnFigureRenderer(deps) {
  const opts = deps || {}
  const arr = (v) => (Array.isArray(v) ? v : [])
  const str = (v) => typeof v === 'string' && v.trim()
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  const md = (src) => (typeof opts.md === 'function' ? opts.md(src) : esc(src))
  const REL = LEARN_REL_LABELS
  const note = (n) => (n ? '<small>' + esc(n) + '</small>' : '')
  const pct = (x) => x.toFixed(2) + '%'
  const RENDER = {
    tree(v) {
      const node = (n, d) => {
        if (!n || typeof n !== 'object' || d > 4) return ''
        const kids = arr(n.children).slice(0, 10)
        const mark = n.mark === true || (n.id && n.id === v.mark)
        return '<li><span class="tn' + (mark ? ' mark' : '') + '"><b>' + esc(n.name) + '</b>' + note(n.note) + '</span>' +
          (kids.length ? '<ul>' + kids.map((k) => node(k, d + 1)).join('') + '</ul>' : '') + '</li>'
      }
      return '<div class="tv"><ul>' + node(v.root, 0) + '</ul></div>'
    },
    web(v) {
      const c = v.center || {}
      const links = arr(v.links).slice(0, 10)
      const n = links.length || 1
      const pts = links.map((l, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
        return { l, x: 50 + 38 * Math.cos(a), y: 50 + 39 * Math.sin(a) }
      })
      const f = (x) => x.toFixed(2)
      const svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + pts.map((p) => '<line x1="50" y1="50" x2="' + f(p.x) + '" y2="' + f(p.y) + '" class="r-' + esc(p.l.rel) + '"/>').join('') + '</svg>'
      const labels = pts.map((p) => '<span class="wl r-' + esc(p.l.rel) + '" style="left:' + f(50 + (p.x - 50) * 0.5) + '%;top:' + f(50 + (p.y - 50) * 0.5) + '%">' + esc(REL[p.l.rel] || p.l.rel || '相关') + '</span>').join('')
      const nodes = pts.map((p) => '<div class="wn" style="left:' + f(p.x) + '%;top:' + f(p.y) + '%"><b>' + esc(p.l.name) + '</b>' + note(p.l.note) + '</div>').join('')
      const center = '<div class="wn wc" style="left:50%;top:50%"><b>' + esc(c.name) + '</b>' + note(c.note) + '</div>'
      const groups = {}
      for (const l of links) (groups[l.rel] = groups[l.rel] || []).push(l)
      const list = '<div class="wv-list"><div class="wv-c">' + esc(c.name) + '</div>' + Object.keys(groups).map((r) => '<div><span class="wl r-' + esc(r) + '">' + esc(REL[r] || r) + '</span>' + groups[r].map((l) => esc(l.name) + (l.note ? '（' + esc(l.note) + '）' : '')).join('、') + '</div>').join('') + '</div>'
      return '<div class="wv"><div class="wv-graph">' + svg + labels + nodes + center + '</div>' + list + '</div>'
    },
    flow(v) {
      const steps = arr(v.steps).slice(0, 10)
      const actors = arr(v.actors).filter((a) => a && a.id).slice(0, 5)
      if (!actors.length) {
        return '<ol class="fl">' + steps.map((s, i) => '<li><span class="fn">' + (i + 1) + '</span><div><b>' + esc(s.title) + '</b><div class="md">' + md(s.body || '') + '</div></div></li>').join('') + '</ol>'
      }
      const n = actors.length
      const col = (id) => actors.findIndex((a) => a.id === id)
      const mid = (i) => ((i + 0.5) / n) * 100
      const lives = actors.map((_, i) => '<span class="sq-life" style="left:' + pct(mid(i)) + '"></span>').join('')
      let h = '<div class="sq" style="--n:' + n + ';--lw:' + Math.max(0.8, n * 0.3).toFixed(1) + 'fr"><div class="sq-lanes sq-head">' + actors.map((a) => '<div><span>' + esc(a.name || a.id) + '</span></div>').join('') + '</div><div class="sq-gap"></div>'
      steps.forEach((s, k) => {
        const a = col(s.from)
        const b = col(s.to)
        const at = col(s.at != null ? s.at : a >= 0 && b < 0 ? s.from : s.to)
        let g = ''
        if (a >= 0 && b >= 0 && a !== b) {
          const l = Math.min(a, b)
          g = '<span class="sq-arr' + (b < a ? ' rev' : '') + '" style="left:' + pct(mid(l)) + ';width:' + pct((Math.abs(b - a) / n) * 100) + '"></span>' +
            '<span class="sq-num" style="left:' + pct((mid(a) + mid(b)) / 2) + '">' + (k + 1) + '</span>'
        } else if (at >= 0 || a >= 0) {
          g = '<span class="sq-num at" style="left:' + pct(mid(at >= 0 ? at : a)) + '">' + (k + 1) + '</span>'
        }
        h += '<div class="sq-lanes sq-cell">' + lives + g + '</div><div class="sq-txt"><b><i>' + (k + 1) + '</i>' + esc(s.title) + '</b>' + (s.body ? '<div class="md">' + md(s.body) + '</div>' : '') + '</div>'
      })
      return h + '</div>'
    },
    compare(v) {
      const items = arr(v.items).slice(0, 4)
      const rows = arr(v.rows).slice(0, 8)
      const val = (r, j) => esc(arr(r.values)[j] == null ? '' : arr(r.values)[j])
      const grid = '<div class="cv-grid" style="grid-template-columns:minmax(84px,.8fr) repeat(' + items.length + ',minmax(0,1fr))"><div class="cv-h"></div>' +
        items.map((it) => '<div class="cv-h">' + esc(it.name) + '</div>').join('') +
        rows.map((r) => '<div class="cv-a">' + esc(r.aspect) + '</div>' + items.map((_, j) => '<div>' + val(r, j) + '</div>').join('')).join('') + '</div>'
      const cards = '<div class="cv-cards">' + items.map((it, j) => '<div class="cv-card"><b>' + esc(it.name) + '</b><dl>' + rows.map((r) => '<div><dt>' + esc(r.aspect) + '</dt><dd>' + val(r, j) + '</dd></div>').join('') + '</dl></div>').join('') + '</div>'
      return grid + cards + (v.bottom ? '<p class="v-bottom">' + esc(v.bottom) + '</p>' : '')
    },
    cause(v) {
      const chain = arr(v.chain).slice(0, 8)
      return '<div class="ca">' + chain.map((c, i) => (i ? '<div class="ca-arrow">↓ 所以</div>' : '') + '<div class="ca-n">' + esc(c.text) + '</div>').join('') + '</div>' +
        (v.flip ? '<div class="ca-flip"><span>反过来想</span>' + esc(String(v.flip).replace(/^反过来想[：:，,]?\s*/, '')) + '</div>' : '')
    },
    analogy(v) {
      const pairs = arr(v.pairs).slice(0, 8)
      return '<div class="an"><div class="an-h">这里</div><div></div><div class="an-h">' + esc(v.source ? '像' + v.source + '里的' : '像') + '</div>' +
        pairs.map((p) => '<div class="an-r">' + esc(p.real) + '</div><div class="an-x">⟷</div><div class="an-l">' + esc(p.like) + '</div>').join('') + '</div>' +
        (v.breaks ? '<div class="an-b"><span>哪里不像</span>' + esc(v.breaks) + '</div>' : '')
    },
    layers(v) {
      const ls = arr(v.layers).slice(0, 6)
      let h = ''
      for (let i = ls.length - 1; i >= 0; i--) {
        const l = ls[i] || {}
        h = '<div class="ly"><div class="ly-h"><b>' + esc(l.name) + '</b>' + note(l.note) + '</div>' + h + '</div>'
      }
      return (v.label ? '<div class="ly-label">' + esc(v.label) + '</div>' : '') + h
    },
    instance(v) {
      if (str(v.code)) {
        const lines = String(v.code).replace(/\n$/, '').split('\n').slice(0, 40)
        const marks = arr(v.marks).filter((m) => Number.isInteger(m.line))
        const at = new Map(marks.map((m, i) => [m.line, i + 1]))
        return '<div class="in-code"><pre>' + lines.map((ln, i) => '<span class="in-l' + (at.has(i + 1) ? ' mk' : '') + '"><i>' + (i + 1) + '</i>' + esc(ln) + (at.has(i + 1) ? '<em>' + at.get(i + 1) + '</em>' : '') + '</span>').join('') + '</pre></div>' +
          (marks.length ? '<ol class="in-notes">' + marks.map((m) => '<li>第 ' + m.line + ' 行：' + esc(m.note) + '</li>').join('') + '</ol>' : '')
      }
      return '<dl class="in-rows">' + arr(v.rows).slice(0, 12).map((r) => '<div><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>').join('') + '</dl>'
    },
    timeline(v) {
      return '<ol class="tl">' + arr(v.events).slice(0, 12).map((e) => '<li><span class="when">' + esc(e.when) + '</span><div><b>' + esc(e.what) + '</b>' + note(e.note) + '</div></li>').join('') + '</ol>'
    },
    scale(v) {
      const items = arr(v.items).slice(0, 10).map((it) => Object.assign({}, it, { value: Number(it.value) || 0 }))
      const t = v.log ? (x) => Math.log10(Math.max(x, 1e-12)) : (x) => x
      const vals = items.map((it) => t(it.value))
      const max = Math.max(...vals, 0)
      const min = v.log ? Math.min(...vals) : 0
      const w = (x) => (max === min ? 100 : 6 + ((x - min) / (max - min)) * 94)
      const fmt = (x) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(1) : String(Math.round(x * 1000) / 1000))
      return '<div class="sc">' + items.map((it, i) => '<div class="sc-r"><span>' + esc(it.name) + '</span><span class="sc-bar"><i style="width:' + w(vals[i]).toFixed(1) + '%"></i></span><span class="sc-v">' + esc(it.label || fmt(it.value) + (v.unit ? ' ' + v.unit : '')) + '</span></div>').join('') + '</div>' +
        (v.log ? '<p class="hint">对数刻度：每长一截是十倍。</p>' : '')
    },
    steps(v) {
      const layer = str(v.svg) || !arr(v.steps).some((x) => x && str(x.svg))
      const ss = arr(v.steps).filter((x) => x && (layer ? str(x.md) || str(x.say) : str(x.svg))).slice(0, 16)
      const says = layer && ss.length && ss.every((x) => !str(x.md))
      if (layer && !ss.length) return RENDER.draw(v)
      const frames = ss.map((x, i) => '<div class="st-frame' + (i ? '' : ' on') + '">' + (x.md ? '<div class="md st-cap">' + md(x.md) + '</div>' : '') + (layer ? '' : RENDER.draw(x)) + '</div>').join('')
      const dots = ss.map((_, i) => '<button type="button" class="st-dot' + (i ? '' : ' on') + '" data-stgo="' + i + '" aria-label="第 ' + (i + 1) + ' 步"></button>').join('')
      return '<div class="st' + (layer ? ' layer' : '') + (says ? ' says' : '') + '">' + frames + (layer ? '<div class="st-pic">' + RENDER.draw(v) + '</div>' : '') + '<div class="st-bar"><button type="button" class="btn sm" data-stmove="-1" disabled>上一步</button><span class="st-dots">' + dots + '</span><button type="button" class="btn sm" data-stmove="1"' + (ss.length > 1 ? '' : ' disabled') + '>下一步</button></div></div>'
    },
    draw(v) {
      const src = String(v.svg || '')
      if (!/^\s*<svg[\s>]/i.test(src)) return ''
      if (window.DOMPurify) {
        ensureLearnPurifyHooks()
        const svg = window.DOMPurify.sanitize(src, { USE_PROFILES: { svg: true, svgFilters: true }, FORBID_TAGS: ['style', 'image', 'foreignObject', 'a', 'script'] })
        return '<div class="dw">' + svg + '</div>'
      }
      if (typeof opts.fallbackSvg === 'function') {
        const svg = opts.fallbackSvg(src)
        return svg ? '<div class="dw">' + svg + '</div>' : ''
      }
      return ''
    },
    formula(v) {
      let tex = '<code>' + esc(v.tex) + '</code>'
      if (window.katex) { try { tex = window.katex.renderToString(String(v.tex || ''), { throwOnError: false, displayMode: true }) } catch { /* keep source */ } }
      return '<div class="fm">' + tex + '</div>' +
        (arr(v.parts).length ? '<dl class="fm-parts">' + arr(v.parts).map((p) => '<div><dt>' + esc(p.sym) + '</dt><dd>' + esc(p.means) + '</dd></div>').join('') + '</dl>' : '') +
        (v.read ? '<p class="v-bottom">' + esc(v.read) + '</p>' : '')
    },
  }
  function viewInnerHTML(v, live) {
    const R = v && RENDER[v.kind]
    if (!R) return ''
    try { return R(v) } catch {
      return live ? '' : '<p class="hint">这张图没画出来。</p>'
    }
  }
  function viewHTML(v, live) {
    if (!v || !RENDER[v.kind]) return ''
    const inner = viewInnerHTML(v, live)
    if (!inner && live) return ''
    return '<figure class="view-fig v-' + esc(v.kind) + '" aria-label="' + esc(v.alt || LEARN_VIEW_KINDS[v.kind]) + '">' + (v.title ? '<figcaption class="vt">' + esc(v.title) + '</figcaption>' : '') + inner + '</figure>'
  }
  return { RENDER, viewHTML, viewInnerHTML }
}
