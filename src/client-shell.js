// Native Learn mode UI for DeepSeek Harness.
// Everything here renders through DSH client slots: in-chat diagrams replace the
// learn-view Markdown fence, the selection pill can save key points, and the
// session header opens a native learning map. No embedded browser document, web tab, or page HTML.

window.__ModuleLoader__.load({
  id: '@local/dsh-learn-mode',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const BASE = '/plugin/learn-mode'
    const CHANGE_EVENT = 'dsh-learn-mode:changed'
    const OPEN_MAP_EVENT = 'dsh-learn-mode:open-map'
    const OPEN_PAGE_EVENT = 'dsh-learn-mode:open-page'
    const VIEW_PREFIX = 'lv'
    const ASK_EVENT = 'dsh-learn-mode:ask'
    const WORKSPACE_CSS = /*__WORKSPACE_CSS__*/
    /*__WORKSPACE_JS__*/

    const GLOBAL_CSS = `
.dsh-learn-card{position:relative;margin:12px 0 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);overflow:visible;max-width:100%;box-shadow:0 1px 2px rgba(15,23,42,.04);--paper:#f2f4f7;--sheet:#ffffff;--ink:#16202b;--ink-2:#465363;--ink-3:#7a8491;--rule:#dce1e7;--accent:#2e44c6;--accent-soft:#e8ebfb;--marker:#ffe07a;--ok:#1c7a51;--r-causes:#b4590a;--r-contrast:#b3261e;--code-bg:#edf0f4}
.dsh-learn-head{display:flex;align-items:center;gap:8px;padding:10px 12px 8px;min-height:24px}
.dsh-learn-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-secondary);line-height:1.5;min-width:0;overflow-wrap:anywhere}
.dsh-learn-head-actions{display:flex;align-items:center;gap:4px;margin-left:auto;flex:none}
.dsh-learn-card-btn{font:inherit;font-size:12px;line-height:1.4;padding:4px 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap}
.dsh-learn-card-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-learn-caption{padding:9px 12px 10px;margin:0 10px 10px;border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.7;white-space:pre-wrap}
.dsh-learn-canvas{margin:0 10px 10px;padding:12px;border-radius:10px;background:var(--sheet);overflow-x:auto;color:var(--ink)}
@media (prefers-color-scheme: dark){
  .dsh-learn-card{--paper:#0F141A;--sheet:#161C24;--ink:#E3E8EE;--ink-2:#A8B2BE;--ink-3:#737E8A;--rule:#27303B;--accent:#8D9CFF;--accent-soft:#222A4D;--marker:#D8B43F;--ok:#5BC693;--r-causes:#F0A35E;--r-contrast:#F2867C;--code-bg:#1C242E}
}
.dsh-learn-canvas svg{display:block;width:100%;height:auto;max-width:720px;margin:0 auto;font-family:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif}
.dsh-learn-controls{display:flex;align-items:center;gap:8px;padding:0 12px 12px;flex-wrap:wrap}
.dsh-learn-btn{font:inherit;font-size:12px;line-height:1.4;padding:5px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dsh-learn-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-learn-btn:disabled{opacity:.45;cursor:default}
.dsh-learn-btn.primary{border-color:transparent;background:var(--dsw-alias-brand-primary);color:#fff}
.dsh-learn-btn.primary:hover{background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-brand-primary));color:#fff}
.dsh-learn-step-count{font-size:12px;color:var(--dsw-alias-label-tertiary);margin:0 2px;min-width:38px;text-align:center}
.dsh-learn-dots{display:flex;align-items:center;gap:4px}
.dsh-learn-dot{width:6px;height:6px;padding:0;border:none;border-radius:50%;background:var(--dsw-alias-border-l2);cursor:pointer}
.dsh-learn-dot.on{background:var(--dsw-alias-brand-primary)}
.dsh-learn-feedback{padding:0 12px 10px;font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:1.5}
.dsh-learn-feedback.error{color:var(--dsw-alias-state-error-primary)}
.dsh-learn-ask-modal{box-sizing:border-box;width:min(540px,100%);padding:18px;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 24px 80px rgba(15,23,42,.32)}
.dsh-learn-ask-title{font-size:15px;font-weight:650;line-height:1.5;margin-bottom:10px}
.dsh-learn-ask-quote{max-height:124px;overflow:auto;margin-bottom:10px;padding:8px 10px;border-left:3px solid var(--dsw-alias-brand-primary);border-radius:0 8px 8px 0;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}
.dsh-learn-ask-input{box-sizing:border-box;width:100%;min-height:76px;resize:vertical;padding:9px 10px;border-radius:9px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.6;outline:none}
.dsh-learn-ask-input:focus{border-color:var(--dsw-alias-brand-primary)}
.dsh-learn-ask-error{margin-top:6px;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary)}
.dsh-learn-ask-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}
.dsh-learn-loading{display:flex;align-items:center;gap:8px;margin:12px 0;padding:13px 15px;border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:13px}
.dsh-learn-pulse{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-brand-primary);animation:dsh-learn-pulse 1.1s ease-in-out infinite;flex:none}
@keyframes dsh-learn-pulse{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1)}}
.dsh-learn-header-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 8px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.dsh-learn-header-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-learn-pill-btn{font:inherit;font-size:13px;line-height:1.4;padding:4px 8px;border:none;border-radius:6px;background:transparent;color:inherit;cursor:pointer;white-space:nowrap}
.dsh-learn-pill-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-learn-pill-btn:disabled{opacity:.5;cursor:default}
.dsh-learn-ws-loading{position:fixed;inset:0;z-index:4501;display:flex;align-items:center;justify-content:center;gap:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font:14px/1.6 system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif}
.dsh-learn-ws-error{position:fixed;inset:0;z-index:4501;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-state-error-primary);font:14px/1.7 system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif}
.dsh-learn-backdrop{position:fixed;inset:0;z-index:5000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(15,23,42,.42);box-sizing:border-box}
.dsh-learn-modal{width:min(940px,100%);height:min(78vh,780px);max-height:100%;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:18px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 24px 80px rgba(15,23,42,.32);overflow:hidden}
.dsh-learn-modal-head{display:flex;align-items:center;gap:12px;padding:15px 18px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
.dsh-learn-modal-title{font-size:16px;font-weight:650;line-height:1.4}
.dsh-learn-modal-sub{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-top:2px;max-width:560px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-learn-modal-close{margin-left:auto;width:28px;height:28px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:20px;line-height:1;cursor:pointer;flex:none}
.dsh-learn-modal-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-learn-modal-body{display:flex;flex:1 1 auto;min-height:0}
.dsh-learn-map-pane{flex:1 1 auto;min-width:0;overflow:auto;padding:20px 24px 28px;background:var(--dsw-alias-bg-base)}
.dsh-learn-marks-pane{width:286px;flex:none;display:flex;flex-direction:column;min-height:0;border-left:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dsh-learn-pane-title{font-size:12px;font-weight:600;color:var(--dsw-alias-label-tertiary);letter-spacing:.02em;padding:14px 16px 8px;flex:none}
.dsh-learn-marks-list{flex:1 1 auto;overflow:auto;padding:0 12px 14px;display:flex;flex-direction:column;gap:8px}
.dsh-learn-empty{padding:22px 10px;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1.8;text-align:center}
.dsh-learn-map-root{max-width:520px;margin:0 auto 0;padding:12px 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);text-align:center}
.dsh-learn-map-root b{display:block;font-size:14px;line-height:1.6;font-weight:600}
.dsh-learn-map-root span{display:block;margin-top:3px;font-size:12px;color:var(--dsw-alias-label-tertiary)}
.dsh-learn-map-spine{position:relative;max-width:640px;margin:0 auto;padding:0 0 0 28px}
.dsh-learn-map-spine:before{content:'';position:absolute;left:8px;top:0;bottom:28px;width:2px;background:var(--dsw-alias-border-l1)}
.dsh-learn-map-node{position:relative;margin-top:22px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.dsh-learn-map-node:before{content:'';position:absolute;left:-26px;top:17px;width:10px;height:10px;border-radius:50%;background:var(--dsw-alias-brand-primary);border:2px solid var(--dsw-alias-bg-base);box-sizing:border-box}
.dsh-learn-map-node:after{content:'';position:absolute;left:-18px;top:21px;width:18px;height:1px;background:var(--dsw-alias-border-l1)}
.dsh-learn-map-q{font-size:14px;font-weight:600;line-height:1.65;overflow-wrap:anywhere}
.dsh-learn-map-a{margin-top:5px;font-size:13px;line-height:1.75;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsh-learn-map-meta{margin-top:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dsh-learn-mark-card{padding:10px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base)}
.dsh-learn-mark-text{font-size:13px;line-height:1.7;color:var(--dsw-alias-label-primary);white-space:pre-wrap;overflow-wrap:anywhere;max-height:132px;overflow:auto}
.dsh-learn-mark-foot{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dsh-learn-mark-del{margin-left:auto;border:none;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:11px;cursor:pointer;padding:2px 4px;border-radius:5px}
.dsh-learn-mark-del:hover{background:var(--dsw-alias-interactive-bg-hover-danger,var(--dsw-alias-interactive-bg-hover));color:var(--dsw-alias-state-error-primary)}
::highlight(dsh-learn-mode){background-color:rgba(255,211,92,.55)}
@media (max-width:720px){
  .dsh-learn-backdrop{padding:10px}
  .dsh-learn-modal{height:88vh;border-radius:14px}
  .dsh-learn-modal-body{flex-direction:column}
  .dsh-learn-marks-pane{width:auto;max-height:38%;border-left:none;border-top:1px solid var(--dsw-alias-border-l1)}
  .dsh-learn-map-pane{padding:16px}
  .dsh-learn-header-btn .dsh-learn-header-label{display:none}
}
`

    function api(pathname, options) {
      const opts = options || {}
      const init = { method: opts.method || 'GET', cache: 'no-store', headers: {} }
      if (opts.body !== undefined) {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(opts.body)
      }
      return fetch(`${BASE}${pathname}`, init).then(async (response) => {
        let body = {}
        try { body = await response.json() } catch { /* empty */ }
        if (!response.ok) {
          const message = body && body.message ? body.message : `HTTP ${response.status}`
          throw Object.assign(new Error(message), { status: response.status })
        }
        return body
      })
    }

    function emitChanged(sessionId) {
      try { window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { sessionId } })) } catch { /* no window */ }
    }

    function usePreset(props) {
      try {
        return typeof props.useProjection === 'function' ? props.useProjection('agentPreset') : undefined
      } catch {
        return undefined
      }
    }

    // DSH's native selection serializer returns the whole learn-view fence when the
    // selection sits inside our rendered card. Use the browser's real selected text there.
    function selectionInLearnCard() {
      try {
        const selection = window.getSelection()
        if (selection && !selection.isCollapsed && selection.rangeCount) {
          const range = selection.getRangeAt(0)
          const node = range.commonAncestorContainer
          const element = node.nodeType === 1 ? node : node.parentElement
          if (element && element.closest && element.closest('.dsh-learn-card')) return true
        }
      } catch { /* ignore */ }
      return false
    }

    function pickedLearnText(props) {
      try {
        if (selectionInLearnCard()) {
          const picked = window.getSelection().toString().trim()
          if (picked) return picked
        }
      } catch { /* fall back to the slot callback */ }
      return typeof props.readText === 'function' ? props.readText() : ''
    }

    function parseView(code) {
      let source = String(code == null ? '' : code).trim()
      if (source.startsWith('```')) {
        source = source.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '').trim()
      }
      const parsed = JSON.parse(source)
      const view = parsed && parsed.view && typeof parsed.view === 'object' ? parsed.view : parsed
      if (!view || typeof view !== 'object' || Array.isArray(view)) throw new Error('图块不是对象')
      if (view.kind !== 'draw' && view.kind !== 'steps') throw new Error('不支持的图块类型')
      if (typeof view.svg !== 'string' || !view.svg.trim()) throw new Error('图块没有 SVG')
      return view
    }

    const SVG_TAGS = new Set([
      'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
      'text', 'tspan', 'defs', 'marker', 'lineargradient', 'radialgradient', 'stop',
      'pattern', 'clippath', 'symbol', 'use', 'title', 'desc',
    ])
    const SVG_ATTRS = new Set([
      'viewbox', 'width', 'height', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r',
      'rx', 'ry', 'd', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width',
      'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
      'stroke-miterlimit', 'opacity', 'font-size', 'font-family', 'font-weight',
      'font-style', 'text-anchor', 'dominant-baseline', 'alignment-baseline', 'transform',
      'id', 'class', 'style', 'points', 'dx', 'dy', 'offset', 'stop-color', 'stop-opacity',
      'marker-start', 'marker-mid', 'marker-end', 'markerwidth', 'markerheight', 'refx',
      'refy', 'orient', 'preserveaspectratio', 'patternunits', 'clippathunits',
      'gradientunits', 'gradienttransform', 'spreadmethod', 'pathlength', 'href',
      'xlink:href', 'rotate', 'textlength', 'lengthadjust', 'letter-spacing',
      'word-spacing', 'vector-effect', 'shape-rendering', 'clip-path', 'xmlns',
      'xmlns:xlink', 'version',
    ])

    let svgSeq = 0

    function sanitizeSvg(input, prefix) {
      const source = String(input == null ? '' : input).trim()
      if (!/^<svg[\s>]/i.test(source)) return ''
      let doc
      try { doc = new DOMParser().parseFromString(source, 'image/svg+xml') } catch { return '' }
      if (!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length) return ''
      const root = doc.documentElement
      if (root.localName.toLowerCase() !== 'svg') return ''
      const walk = (element) => {
        const tag = element.localName.toLowerCase()
        if (!SVG_TAGS.has(tag)) { element.remove(); return }
        for (const attr of [...element.attributes]) {
          const name = attr.name
          const lower = name.toLowerCase()
          const value = attr.value || ''
          if (lower.startsWith('on')) { element.removeAttribute(name); continue }
          if (lower === 'href' || lower === 'xlink:href') {
            if (!value.trim().startsWith('#')) element.removeAttribute(name)
            continue
          }
          if (lower === 'style') {
            if (/expression\(|javascript:|@import|url\(\s*['"]?(?!#)/i.test(value)) element.removeAttribute(name)
            continue
          }
          if (lower === 'fill' || lower === 'stroke' || lower === 'clip-path' || lower === 'marker-start' || lower === 'marker-mid' || lower === 'marker-end') {
            if (/javascript:|url\(\s*['"]?(?!#)/i.test(value)) element.removeAttribute(name)
            continue
          }
          if (lower.startsWith('data-')) continue
          if (!SVG_ATTRS.has(lower)) element.removeAttribute(name)
        }
        for (const child of [...element.children]) walk(child)
      }
      walk(root)
      let vb = root.getAttribute('viewBox')
      if (!vb) {
        const w = Number.parseFloat(root.getAttribute('width') || '')
        const hgt = Number.parseFloat(root.getAttribute('height') || '')
        if (Number.isFinite(w) && w > 0 && Number.isFinite(hgt) && hgt > 0) {
          vb = `0 0 ${w} ${hgt}`
          root.setAttribute('viewBox', vb)
        }
      }
      root.removeAttribute('width')
      root.removeAttribute('height')
      const idMap = {}
      const nodes = [root, ...root.querySelectorAll('[id]')]
      for (const el of nodes) {
        const id = el.getAttribute('id')
        if (!id) continue
        const next = `${prefix}${id}`
        idMap[id] = next
        el.setAttribute('id', next)
      }
      if (Object.keys(idMap).length) {
        for (const el of [root, ...root.querySelectorAll('*')]) {
          for (const attr of [...el.attributes]) {
            let value = attr.value
            if (!value.includes('url(#') && !value.startsWith('#')) continue
            value = value
              .replace(/url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/g, (match, id) => (idMap[id] ? `url(#${idMap[id]})` : match))
              .replace(/^#(.+)$/, (match, id) => (idMap[id] ? `#${idMap[id]}` : match))
            if (value !== attr.value) el.setAttribute(attr.name, value)
          }
        }
      }
      try { return new XMLSerializer().serializeToString(root) } catch { return '' }
    }

    // ---------- highlight saved key points in native prose and our cards ----------

    function textNodesOf(root) {
      const nodes = []
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()
      while (node) {
        const parent = node.parentElement
        const tag = parent ? parent.tagName.toLowerCase() : ''
        if (node.nodeValue && node.nodeValue.trim() && tag !== 'script' && tag !== 'style' && tag !== 'textarea' && tag !== 'button') {
          nodes.push(node)
        }
        node = walker.nextNode()
      }
      return nodes
    }

    function normalizedText(text) {
      let out = ''
      const starts = []
      const ends = []
      let index = 0
      let inSpace = false
      while (index < text.length) {
        const ch = text[index]
        if (/\s/.test(ch)) {
          if (!inSpace && out) {
            out += ' '
            starts.push(index)
            ends.push(index + 1)
            inSpace = true
          }
          index += 1
          continue
        }
        inSpace = false
        out += ch
        starts.push(index)
        ends.push(index + 1)
        index += 1
      }
      if (out.endsWith(' ')) {
        out = out.slice(0, -1)
        starts.pop()
        ends.pop()
      }
      return { text: out, starts, ends }
    }

    function offsetInNodes(nodes, offsets, absolute) {
      for (let i = 0; i < offsets.length; i += 1) {
        const base = offsets[i]
        const len = nodes[i].nodeValue.length
        if (absolute < base + len || i === offsets.length - 1) {
          return { node: nodes[i], offset: Math.max(0, Math.min(len, absolute - base)) }
        }
      }
      return null
    }

    function collectRanges(root, needle, ranges) {
      if (!root || !needle || needle.length < 2) return
      const nodes = textNodesOf(root)
      if (!nodes.length) return
      let full = ''
      const offsets = []
      for (const node of nodes) {
        offsets.push(full.length)
        full += node.nodeValue
      }
      const normalized = normalizedText(full)
      let from = 0
      let added = 0
      while (added < 8 && ranges.length < 240) {
        const at = normalized.text.indexOf(needle, from)
        if (at < 0) break
        from = at + Math.max(1, needle.length)
        const startAbs = normalized.starts[at]
        const endAbs = normalized.ends[at + needle.length - 1]
        if (startAbs == null || endAbs == null) continue
        const start = offsetInNodes(nodes, offsets, startAbs)
        const end = offsetInNodes(nodes, offsets, endAbs)
        if (!start || !end) continue
        try {
          const range = document.createRange()
          range.setStart(start.node, start.offset)
          range.setEnd(end.node, end.offset)
          ranges.push(range)
          added += 1
        } catch { /* invalid partial range, skip */ }
      }
    }

    function applyHighlights(marks) {
      if (!window.CSS || !window.CSS.highlights || typeof window.Highlight !== 'function') return
      if (!marks || !marks.length) {
        window.CSS.highlights.delete('dsh-learn-mode')
        return
      }
      const roots = document.querySelectorAll('[data-conversation-content] [data-text-interaction-source], [data-conversation-content] [data-dsh-learn-card]')
      const ranges = []
      for (const root of roots) {
        for (const mark of marks) {
          const needle = String(mark.text || '').replace(/\s+/g, ' ').trim()
          if (needle.length >= 2) collectRanges(root, needle, ranges)
          if (ranges.length >= 240) break
        }
        if (ranges.length >= 240) break
      }
      try {
        window.CSS.highlights.set('dsh-learn-mode', new window.Highlight(...ranges))
      } catch { /* older engine: saved marks still exist in the map */ }
    }

    function clearHighlights() {
      if (window.CSS && window.CSS.highlights) window.CSS.highlights.delete('dsh-learn-mode')
    }

    // ---------- small components ----------

    function MapIcon(props) {
      const size = props && props.size ? props.size : 15
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z' }),
        h('path', { d: 'M9 4v13M15 6.5v13' }),
      )
    }

    function LearnButton(props) {
      const { className, children, title, onClick, disabled, primary } = props
      return h('button', {
        type: 'button', title, 'aria-label': props['aria-label'], onClick, disabled,
        className: `${className || 'dsh-learn-card-btn'}${primary ? ' primary' : ''}`,
      }, children)
    }

    function StepDots({ count, step, onGo }) {
      const dots = []
      for (let i = 0; i < count; i += 1) {
        dots.push(h('button', {
          key: i, type: 'button', className: `dsh-learn-dot${i === step ? ' on' : ''}`,
          'aria-label': `第 ${i + 1} 步`, onClick: () => onGo(i),
        }))
      }
      return h('span', { className: 'dsh-learn-dots' }, dots)
    }

    function LearnViewCard(props) {
      const view = props.view
      const sessionId = props.sessionId
      const editable = props.editable
      const canvasRef = React.useRef(null)
      const [step, setStep] = React.useState(0)
      const seqRef = React.useRef(0)
      if (!seqRef.current) {
        svgSeq += 1
        seqRef.current = svgSeq
      }
      const svgHtml = React.useMemo(() => sanitizeSvg(view.svg, `${VIEW_PREFIX}${seqRef.current}-`), [view.svg])
      const steps = React.useMemo(() => (Array.isArray(view.steps) ? view.steps.filter((item) => item && typeof item === 'object') : []).slice(0, 16), [view.steps])
      const hasSteps = view.kind === 'steps' && steps.length > 0
      const currentStep = hasSteps ? Math.min(step, steps.length - 1) : 0
      const saysInsideSvg = /data-say\s*=/.test(String(view.svg || ''))
      const caption = hasSteps ? (steps[currentStep].md || (saysInsideSvg ? '' : (steps[currentStep].say || ''))) : ''

      React.useEffect(() => {
        const host = canvasRef.current
        if (!host) return
        const nodes = host.querySelectorAll('[data-step], [data-say]')
        for (const node of nodes) {
          const current = currentStep + 1
          let hidden = false
          let dimmed = false
          const ds = node.getAttribute('data-step')
          if (ds) {
            const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(ds)
            if (match) {
              const first = Number(match[1])
              const last = match[2] != null ? Number(match[2]) : Number.POSITIVE_INFINITY
              hidden = current < first || current > last
            }
          }
          const say = node.getAttribute('data-say')
          if (say) {
            const n = Number.parseInt(say, 10)
            if (n) {
              if (current < n) hidden = true
              else if (current > n) dimmed = true
            }
          }
          node.style.transition = 'opacity .25s ease'
          node.style.opacity = hidden ? '0' : (dimmed ? '0.32' : '1')
          node.style.pointerEvents = hidden ? 'none' : 'auto'
        }
      }, [currentStep, svgHtml, view.svg, hasSteps])

      if (!svgHtml) return props.children || null

      const openMap = () => {
        try { window.dispatchEvent(new CustomEvent(OPEN_MAP_EVENT, { detail: { sessionId } })) } catch { /* ignore */ }
      }

      const title = typeof view.title === 'string' && view.title.trim() ? view.title.trim() : (hasSteps ? '一步步看' : '图解')
      const alt = typeof view.alt === 'string' ? view.alt.trim() : ''

      return h('figure', {
        className: 'dsh-learn-card', 'data-dsh-learn-card': '1',
        'aria-label': alt || title,
      },
        h('div', { className: 'dsh-learn-head' },
          h('span', { className: 'dsh-learn-title' }, title),
          h('div', { className: 'dsh-learn-head-actions' },
            editable ? h(LearnButton, { onClick: openMap, title: '打开学习地图' }, '学习地图') : null,
          ),
        ),
        hasSteps && caption ? h('div', { className: 'dsh-learn-caption' }, caption) : null,
        h('div', { className: 'dsh-learn-canvas', ref: canvasRef, dangerouslySetInnerHTML: { __html: svgHtml } }),
        hasSteps ? h('div', { className: 'dsh-learn-controls' },
          h(LearnButton, { onClick: () => setStep(Math.max(0, currentStep - 1)), disabled: currentStep === 0 }, '上一步'),
          h(StepDots, { count: steps.length, step: currentStep, onGo: setStep }),
          h('span', { className: 'dsh-learn-step-count' }, `${currentStep + 1} / ${steps.length}`),
          h(LearnButton, { onClick: () => setStep(Math.min(steps.length - 1, currentStep + 1)), disabled: currentStep === steps.length - 1 }, '下一步'),
        ) : null,
      )
    }

    function LearnFence(props) {
      const learn = usePreset(props) === 'learn'
      const streaming = props.streaming === true
      const parsed = React.useMemo(() => {
        if (streaming) return { view: null, error: null }
        try {
          return { view: parseView(props.code), error: null }
        } catch (error) {
          return { view: null, error }
        }
      }, [props.code, streaming])

      if (streaming) {
        return h('div', { className: 'dsh-learn-loading', role: 'status' },
          h('span', { className: 'dsh-learn-pulse' }),
          h('span', null, '正在生成图示…'),
        )
      }
      if (!parsed.view) {
        return props.children || h('pre', null, String(props.code || ''))
      }
      return h(LearnViewCard, {
        view: parsed.view, sessionId: props.sessionId, editable: learn, children: props.children,
      })
    }

    function LearnProseMark(props) {
      const learn = usePreset(props) === 'learn'
      const [saving, setSaving] = React.useState(false)
      const [done, setDone] = React.useState(false)
      if (!learn) return null
      const save = async (event) => {
        event.preventDefault()
        event.stopPropagation()
        if (saving) return
        const text = pickedLearnText(props)
        if (!text || !text.trim()) return
        setSaving(true)
        try {
          await api('/mark', { method: 'POST', body: { sessionId: props.sessionId, text: text.trim(), source: selectionInLearnCard() ? 'view' : 'chat' } })
          emitChanged(props.sessionId)
          setDone(true)
          if (typeof props.clearSelection === 'function') props.clearSelection()
          if (typeof props.dismiss === 'function') props.dismiss()
        } catch {
          setSaving(false)
        }
      }
      return h('button', {
        type: 'button', className: 'dsh-learn-pill-btn', disabled: saving, onClick: save,
        title: '把选中的原文存进学习地图，之后回答会照顾这些重点',
      }, saving ? '标记中…' : (done ? '已标记' : '标记'))
    }

    function LearnAskAction(props) {
      const learn = usePreset(props) === 'learn'
      if (!learn) return null
      const openAsk = () => {
        const picked = pickedLearnText(props)
        if (!picked || !picked.trim()) return
        try {
          window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { sessionId: props.sessionId, quote: picked.trim().slice(0, 4000) } }))
        } catch { /* no window */ }
        if (typeof props.clearSelection === 'function') props.clearSelection()
        if (typeof props.dismiss === 'function') props.dismiss()
      }
      return h('button', {
        type: 'button', className: 'dsh-learn-pill-btn', onClick: openAsk,
        title: '把选中的内容带进当前会话追问',
      }, '问 AI')
    }

    function LearnAskHost(props) {
      const sessionId = props.sessionId
      const [open, setOpen] = React.useState(false)
      const [quote, setQuote] = React.useState('')
      const [text, setText] = React.useState('')
      const [sending, setSending] = React.useState(false)
      const [error, setError] = React.useState('')
      const inputRef = React.useRef(null)

      React.useEffect(() => {
        const onAsk = (event) => {
          const detail = event.detail || {}
          if (detail.sessionId && detail.sessionId !== sessionId) return
          setQuote(String(detail.quote || ''))
          setText('')
          setError('')
          setOpen(true)
        }
        window.addEventListener(ASK_EVENT, onAsk)
        return () => window.removeEventListener(ASK_EVENT, onAsk)
      }, [sessionId])

      React.useEffect(() => {
        if (open && inputRef.current) inputRef.current.focus()
      }, [open])

      React.useEffect(() => {
        setOpen(false)
        setError('')
      }, [sessionId])

      React.useEffect(() => {
        if (!open) return undefined
        const onKey = (event) => {
          if (event.key === 'Escape' && !sending) setOpen(false)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [open, sending])

      if (!open || typeof document === 'undefined') return null

      const close = () => {
        if (sending) return
        setOpen(false)
        setError('')
      }

      const send = async () => {
        if (sending) return
        setSending(true)
        setError('')
        try {
          await api('/ask', {
            method: 'POST',
            body: { sessionId, text: text.trim() || '请解释这段内容。', quote },
          })
          setSending(false)
          setOpen(false)
          setQuote('')
          setText('')
          emitChanged(sessionId)
        } catch (err) {
          setSending(false)
          setError(err.message || '发送失败')
        }
      }

      return ReactDOM.createPortal(
        h('div', {
          className: 'dsh-learn-backdrop',
          onMouseDown: (event) => { if (event.target === event.currentTarget) close() },
        },
          h('section', {
            className: 'dsh-learn-ask-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '向 AI 追问',
          },
            h('div', { className: 'dsh-learn-ask-title' }, '问 AI'),
            h('div', { className: 'dsh-learn-ask-quote' }, quote),
            h('textarea', {
              ref: inputRef, className: 'dsh-learn-ask-input', value: text,
              placeholder: '想追问这段什么？留空也可以，会请 AI 解释这段。',
              onChange: (event) => setText(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                  event.preventDefault()
                  void send()
                }
              },
            }),
            error ? h('div', { className: 'dsh-learn-ask-error' }, error) : null,
            h('div', { className: 'dsh-learn-ask-actions' },
              h(LearnButton, { onClick: close, disabled: sending }, '取消'),
              h(LearnButton, { onClick: () => { void send() }, disabled: sending, primary: true }, sending ? '发送中…' : '发送追问'),
            ),
          ),
        ),
        document.body,
      )
    }

    let vendorPromise = null
    function loadVendorScript(src) {
      return new Promise((resolve) => {
        const existing = [...document.scripts].find((script) => script.src === src)
        if (existing) { resolve(); return }
        const script = document.createElement('script')
        script.src = src
        script.async = false
        script.dataset.dshLearnVendor = '1'
        script.onload = () => resolve()
        script.onerror = () => resolve()
        document.head.appendChild(script)
      })
    }
    function ensureWorkspaceVendor() {
      if (window.marked && window.DOMPurify && window.katex) return Promise.resolve()
      if (!vendorPromise) {
        if (![...document.querySelectorAll('link[data-dsh-learn-vendor]')].some((link) => link.href === new URL(`${BASE}/vendor/katex/katex.min.css`, location.href).href)) {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = `${BASE}/vendor/katex/katex.min.css`
          link.dataset.dshLearnVendor = '1'
          document.head.appendChild(link)
        }
        vendorPromise = Promise.all([
          loadVendorScript(`${BASE}/vendor/marked.min.js`),
          loadVendorScript(`${BASE}/vendor/purify.min.js`),
          loadVendorScript(`${BASE}/vendor/katex/katex.min.js`),
        ]).then(() => undefined)
      }
      return vendorPromise
    }

    function BookIcon(props) {
      const size = props && props.size ? props.size : 15
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      },
        h('path', { d: 'M4 5.2c2.8-.8 5.5-.3 8 1.3v13c-2.5-1.6-5.2-2.1-8-1.3v-13z' }),
        h('path', { d: 'M20 5.2c-2.8-.8-5.5-.3-8 1.3v13c2.5-1.6 5.2-2.1 8-1.3v-13z' }),
      )
    }

    function LearnWorkspaceOverlay(props) {
      const sessionId = props.sessionId
      const initialMap = props.initialMap === true
      const onClose = props.onClose
      const hostRef = React.useRef(null)
      const [ready, setReady] = React.useState(false)
      const [error, setError] = React.useState('')

      React.useEffect(() => {
        let cancelled = false
        let instance = null
        setReady(false)
        setError('')
        ensureWorkspaceVendor().then(() => {
          if (cancelled || !hostRef.current) return
          try {
            instance = mountLearnWorkspace(hostRef.current, { sessionId, initialMap, onClose })
            setReady(true)
          } catch (err) {
            setError(String(err && err.message ? err.message : err))
          }
        })
        return () => {
          cancelled = true
          if (instance) {
            try { instance.destroy() } catch { /* already gone */ }
          }
        }
      }, [sessionId, initialMap, onClose])

      if (typeof document === 'undefined') return null
      return ReactDOM.createPortal(
        h(React.Fragment, null,
          h('style', null, WORKSPACE_CSS),
          !ready && !error ? h('div', { className: 'dsh-learn-ws-loading' },
            h('span', { className: 'dsh-learn-pulse' }),
            h('span', null, '正在打开学习页…'),
          ) : null,
          error ? h('div', { className: 'dsh-learn-ws-error' }, `学习页没有打开：${error}`) : null,
          h('div', { ref: hostRef }),
        ),
        document.body,
      )
    }

    function dispatchWorkspace(name, sessionId) {
      try { window.dispatchEvent(new CustomEvent(name, { detail: { sessionId } })) } catch { /* no window */ }
    }

    function LearnPageButton(props) {
      const learn = usePreset(props) === 'learn'
      const sessionId = props.sessionId
      if (!learn) return null
      return h('button', {
        type: 'button', className: 'dsh-learn-header-btn', title: '打开学习页', 'aria-label': '打开学习页',
        onClick: () => dispatchWorkspace(OPEN_PAGE_EVENT, sessionId),
      },
        h(BookIcon, { size: 15 }),
        h('span', { className: 'dsh-learn-header-label' }, '学习页'),
      )
    }

    function LearnMapButton(props) {
      const learn = usePreset(props) === 'learn'
      const sessionId = props.sessionId
      if (!learn) return null
      return h('button', {
        type: 'button', className: 'dsh-learn-header-btn', title: '学习地图', 'aria-label': '学习地图',
        onClick: () => dispatchWorkspace(OPEN_MAP_EVENT, sessionId),
      },
        h(MapIcon, { size: 15 }),
        h('span', { className: 'dsh-learn-header-label' }, '学习地图'),
      )
    }

    function LearnDock(props) {
      const sessionId = props.sessionId
      const learn = usePreset(props) === 'learn'
      const [workspace, setWorkspace] = React.useState({ open: false, map: false })
      const closeWorkspace = React.useCallback(() => setWorkspace({ open: false, map: false }), [])

      React.useEffect(() => {
        setWorkspace({ open: false, map: false })
      }, [sessionId])

      React.useEffect(() => {
        if (!learn || !sessionId) return undefined
        const onOpenMap = (event) => {
          const wanted = event.detail && event.detail.sessionId
          if (wanted && wanted !== sessionId) return
          setWorkspace({ open: true, map: true })
        }
        const onOpenPage = (event) => {
          const wanted = event.detail && event.detail.sessionId
          if (wanted && wanted !== sessionId) return
          setWorkspace({ open: true, map: false })
        }
        window.addEventListener(OPEN_MAP_EVENT, onOpenMap)
        window.addEventListener(OPEN_PAGE_EVENT, onOpenPage)
        return () => {
          window.removeEventListener(OPEN_MAP_EVENT, onOpenMap)
          window.removeEventListener(OPEN_PAGE_EVENT, onOpenPage)
        }
      }, [learn, sessionId])

      React.useEffect(() => {
        if (!learn || !sessionId) return undefined
        let cancelled = false
        let timer = 0
        let tries = 0
        const run = () => {
          if (cancelled) return
          api('/ensure', { method: 'POST', body: { sessionId } })
            .then((body) => {
              if (cancelled) return
              if (body && body.learn) {
                emitChanged(sessionId)
                return
              }
              if (tries < 4) {
                tries += 1
                timer = setTimeout(run, 500)
              }
            })
            .catch(() => {
              if (cancelled) return
              if (tries < 4) {
                tries += 1
                timer = setTimeout(run, 600)
              }
            })
        }
        run()
        return () => {
          cancelled = true
          clearTimeout(timer)
        }
      }, [learn, sessionId])

      React.useEffect(() => {
        if (!learn || !sessionId) {
          clearHighlights()
          return undefined
        }
        let disposed = false
        let marks = []
        let timer = 0
        let observer = null
        const apply = () => {
          if (disposed) return
          try { applyHighlights(marks) } catch { /* highlighting must never break chat */ }
        }
        const schedule = () => {
          if (disposed || timer) return
          timer = setTimeout(() => {
            timer = 0
            apply()
          }, 160)
        }
        const load = () => {
          api(`/state?sessionId=${encodeURIComponent(sessionId)}`)
            .then((body) => {
              if (disposed) return
              marks = body && body.project && Array.isArray(body.project.marks) ? body.project.marks : []
              apply()
            })
            .catch(() => { /* map can still load later */ })
        }
        const onChange = (event) => {
          if (!event.detail || !event.detail.sessionId || event.detail.sessionId === sessionId) load()
        }
        load()
        try {
          observer = new MutationObserver(schedule)
          observer.observe(document.body, { subtree: true, childList: true, characterData: true })
        } catch { /* observer unavailable */ }
        window.addEventListener(CHANGE_EVENT, onChange)
        return () => {
          disposed = true
          if (timer) clearTimeout(timer)
          if (observer) observer.disconnect()
          window.removeEventListener(CHANGE_EVENT, onChange)
          clearHighlights()
        }
      }, [learn, sessionId])

      if (!learn) return null
      return h(React.Fragment, null,
        h('style', null, GLOBAL_CSS),
        h(LearnAskHost, { sessionId }),
        workspace.open ? h(LearnWorkspaceOverlay, {
          sessionId, initialMap: workspace.map, onClose: closeWorkspace,
        }) : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'dsh-learn-mode-dock',
          order: 45,
        }, LearnDock))

        ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
          name: 'conversation.chat.markdown.fence',
          id: '@local/dsh-learn-mode/fence',
          key: 'learn-view',
          order: 10,
        }, LearnFence))

        ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
          name: 'conversation.chat.selection-actions',
          id: 'dsh-learn-mode-mark',
          order: 20,
        }, LearnProseMark))

        ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
          name: 'conversation.chat.selection-actions',
          id: 'dsh-learn-mode-ask',
          order: 30,
        }, LearnAskAction))

        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'dsh-learn-mode-page',
          order: 29,
        }, LearnPageButton))

        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'dsh-learn-mode-map',
          order: 30,
        }, LearnMapButton))
      },
    }
  },
})
