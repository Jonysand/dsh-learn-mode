// Native Learn mode host: independent per-session learning projects, the old
// Vibe Learning page model (QAs, anchored note pages, retell pages, marks),
// prompt context for each question, and routes for the native workspace UI.
// It never calls or reads the old Vibe Learning service or data directory.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { ProjectStore, cleanText, validSessionId } from './store.js'
import {
  parseAnswer,
  buildQuestionContext,
  pageOf,
  qasOnPage,
  retellOf,
  qaById,
} from './learning.js'

const PLUGIN_DIR = fileURLToPath(new URL('.', import.meta.url))
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
export const DEFAULT_DATA_ROOT = process.env.DSH_LEARN_MODE_HOME
  ? path.resolve(process.env.DSH_LEARN_MODE_HOME)
  : path.join(DSH_HOME, 'learn-mode')
export const ROUTES = {
  ensure: '/plugin/learn-mode/ensure',
  state: '/plugin/learn-mode/state',
  ask: '/plugin/learn-mode/ask',
  cancel: '/plugin/learn-mode/cancel',
  qaUpdate: '/plugin/learn-mode/qa/update',
  qaDelete: '/plugin/learn-mode/qa/delete',
  kept: '/plugin/learn-mode/qa/kept',
  undo: '/plugin/learn-mode/undo',
  title: '/plugin/learn-mode/title',
  file: '/plugin/learn-mode/file',
  mark: '/plugin/learn-mode/mark',
  markDelete: '/plugin/learn-mode/mark/delete',
  vendor: '/plugin/learn-mode/vendor',
}

const MAX_BODY = 4 * 1024 * 1024

function sendJson(res, status, body) {
  if (res.writableEnded) return
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(text)
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) throw Object.assign(new Error('请求体太大'), { status: 413 })
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks).toString('utf8').trim()
  if (!text) return {}
  return JSON.parse(text)
}

function contentText(content) {
  if (!Array.isArray(content)) return ''
  return content
    .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('\n')
    .trim()
}

function errorStatus(error, fallback = 500) {
  const status = Number(error?.status)
  return Number.isInteger(status) && status >= 400 && status < 600 ? status : fallback
}

function validThread(thread) {
  return thread === '' || thread === '~r' || /^[A-Za-z0-9_-]{1,80}$/.test(thread)
}

export class LearnHost {
  constructor({ ctx, store, spec, log = () => {} }) {
    this.ctx = ctx
    this.store = store
    this.spec = spec
    this.pushLog = log
    this.ensuring = new Map()
    this.cwdPrepared = new Set()
    this.pendingQueues = new Map()
    this.runtime = new Map()
    this.streams = new Map()
    this.failed = new Map()
    this.cancelRequested = new Set()
    this.disposers = []
    this.bindEvents()
  }

  service(name) {
    if (typeof this.ctx?.get === 'function') {
      const found = this.ctx.get(name)
      if (found !== undefined) return found
    }
    return this.ctx?.[name]
  }

  bindEvents() {
    try {
      const disposeSession = this.ctx?.on?.('session/event', (session, event) => this.onSessionEvent(session, event))
      if (typeof disposeSession === 'function') this.disposers.push(disposeSession)
    } catch { /* minimal hosts */ }
    try {
      const disposeStream = this.ctx?.on?.('agent/assistant-stream', (payload) => this.onAssistantStream(payload))
      if (typeof disposeStream === 'function') this.disposers.push(disposeStream)
    } catch { /* minimal hosts */ }
    for (const [name, handler] of [
      ['workspace/session-archived', (request) => this.onSessionArchived(request)],
      ['workspace/session-unarchiving', (request) => this.onSessionUnarchiving(request)],
      ['workspace/session-deleted', (request) => this.onSessionDeleted(request)],
    ]) {
      try {
        const dispose = this.ctx?.on?.(name, handler)
        if (typeof dispose === 'function') this.disposers.push(dispose)
      } catch { /* minimal hosts */ }
    }
  }

  close() {
    for (const dispose of this.disposers.splice(0)) {
      try { dispose() } catch { /* already unloaded */ }
    }
  }

  forgetSession(sessionId) {
    const id = String(sessionId || '')
    if (!validSessionId(id)) return false
    const state = this.runtime.get(id)
    const qaIds = new Set()
    if (state?.activeQaId) qaIds.add(state.activeQaId)
    for (const entry of this.pendingQueues.get(id) || []) {
      if (entry?.qaId) qaIds.add(entry.qaId)
    }
    this.runtime.delete(id)
    this.pendingQueues.delete(id)
    this.failed.delete(id)
    this.cwdPrepared.delete(id)
    for (const qaId of qaIds) {
      this.streams.delete(qaId)
      this.cancelRequested.delete(qaId)
    }
    try {
      return this.store.deleteProject(id)
    } catch (error) {
      this.pushLog(`删除会话学习项目失败（${id}）：${error?.message || error}`)
      return false
    }
  }

  onSessionArchived(request) {
    return this.forgetSession(request?.sessionId)
  }

  onSessionDeleted(request) {
    for (const id of Array.isArray(request?.sessionIds) ? request.sessionIds : []) {
      this.forgetSession(id)
    }
  }

  onSessionUnarchiving(request) {
    const id = String(request?.sessionId || '')
    if (validSessionId(id)) this.store.reopen(id)
  }

  presetOf(agent) {
    const presets = this.service('agentPresets')
    let id = ''
    try { id = presets?.presetForSession?.(agent?.session) || '' } catch { /* next */ }
    if (!id) {
      try { id = presets?.composedPreset?.(agent?.ctx) || '' } catch { /* next */ }
    }
    if (!id) id = agent?.session?.header?.agentPreset || ''
    return String(id || '')
  }

  isLearnSession(session) {
    if (!session?.id) return false
    if (session.header?.agentPreset === 'learn') return true
    try {
      if (this.service('agentPresets')?.presetForSession?.(session) === 'learn') return true
    } catch { /* fall through */ }
    return this.store.has(String(session.id))
  }

  runtimeOf(sessionId) {
    let state = this.runtime.get(sessionId)
    if (!state) {
      state = { currentTurn: 0, activeQaId: null, raw: '', stream: '' }
      this.runtime.set(sessionId, state)
    }
    return state
  }

  queueOf(sessionId) {
    let queue = this.pendingQueues.get(sessionId)
    if (!queue) {
      queue = []
      this.pendingQueues.set(sessionId, queue)
    }
    return queue
  }

  fail(sessionId, qaId, code, message) {
    let map = this.failed.get(sessionId)
    if (!map) {
      map = new Map()
      this.failed.set(sessionId, map)
    }
    map.set(qaId, { code, message: String(message || ''), at: Date.now() })
    if (map.size > 40) {
      const oldest = [...map.entries()].sort((a, b) => a[1].at - b[1].at).slice(0, map.size - 40)
      for (const [id] of oldest) map.delete(id)
    }
  }

  promptTextForSession(session) {
    if (!session || !this.isLearnSession(session)) return ''
    const sessionId = String(session.id)
    const project = this.store.get(sessionId)
    let text = this.spec
    if (!project) return text
    const state = this.runtime.get(sessionId)
    let activeQa = state?.activeQaId ? qaById(project, state.activeQaId) : null
    if (!activeQa) {
      // If prompt assembly happens a moment before user/message is committed,
      // use the oldest still-pending plugin QA as a safe fallback.
      const pending = project.qas.filter((qa) => qa.pending)
      activeQa = pending[0] || null
    }
    if (activeQa) {
      text += '\n\n' + buildQuestionContext(project, activeQa)
    } else {
      text += `\n\n【主题】${project.title || '学习项目'}`
      const recent = qasOnPage(project, '').filter((qa) => !qa.pending).slice(-3)
      if (recent.length) {
        text += '\n\n【开头页最近的问答】\n' + recent.map((qa) => `问：${qa.q}\n答：${String(qa.raw || '').slice(0, 300)}`).join('\n\n')
      }
    }
    return text
  }

  async ensure(sessionId) {
    if (!validSessionId(sessionId)) {
      throw Object.assign(new Error('会话 id 不对。'), { status: 400 })
    }
    if (this.store.isClosed(sessionId)) {
      throw Object.assign(new Error('这个学习项目已随会话归档删除。'), { code: 'project_deleted', status: 409 })
    }
    if (this.ensuring.has(sessionId)) return this.ensuring.get(sessionId)
    const pending = this.ensureNow(sessionId).finally(() => { this.ensuring.delete(sessionId) })
    this.ensuring.set(sessionId, pending)
    return pending
  }

  async ensureNow(sessionId) {
    const controller = this.service('sessionController')
    if (!controller || typeof controller.resolveAgent !== 'function') {
      throw new Error('当前 DSH 没有可用的会话服务。')
    }
    const resolved = await controller.resolveAgent(sessionId)
    if (resolved?.error) throw resolved.error
    const agent = resolved?.agent
    if (!agent) throw new Error('找不到这个 DSH 会话。')
    if (this.store.isClosed(sessionId)) {
      throw Object.assign(new Error('这个学习项目已随会话归档删除。'), { code: 'project_deleted', status: 409 })
    }
    const preset = this.presetOf(agent)
    if (preset !== 'learn') return { learn: false, preset }
    const { project, created, dir } = this.store.ensure(sessionId)
    const session = agent.session
    if (!this.cwdPrepared.has(sessionId)) {
      try {
        const workingDirectory = this.service('workingDirectory')
        if (typeof workingDirectory?.set === 'function') {
          await workingDirectory.set(agent, dir)
          this.cwdPrepared.add(sessionId)
        }
      } catch (error) {
        this.pushLog(`设置学习会话目录失败：${error?.message || error}`)
      }
    }
    const latest = this.store.get(sessionId) || project
    return { learn: true, created, sessionId, title: latest.title, projectDir: dir, preset }
  }

  // ---------- reply capture and per-question context ----------

  onSessionEvent(session, event) {
    if (!session?.id || !event?.type) return
    if (this.store.isClosed(String(session.id))) return
    if (!this.isLearnSession(session)) return
    const sessionId = String(session.id)
    const state = this.runtimeOf(sessionId)
    const data = event.data || {}
    if (event.type === 'turn/start') {
      state.currentTurn = Number(data.turn) || 0
      return
    }
    if (event.type === 'user/message') {
      if (data.role && data.role !== 'user') return
      const sourceKind = data.source?.kind
      if (sourceKind && sourceKind !== 'user') return
      const text = contentText(data.content)
      if (!text) return
      const queue = this.queueOf(sessionId)
      const index = queue.findIndex((entry) => entry.question === text)
      if (index >= 0) {
        const [entry] = queue.splice(index, 1)
        state.activeQaId = entry.qaId
        state.activeTurn = state.currentTurn
        state.raw = ''
        state.stream = ''
        return
      }
      // A message typed in DSH's native composer belongs to the root page.
      try {
        const qa = this.store.createQa(sessionId, { q: text, thread: '' })
        state.activeQaId = qa.id
        state.activeTurn = state.currentTurn
        state.raw = ''
        state.stream = ''
      } catch (error) {
        this.pushLog(`创建学习问答失败：${error?.message || error}`)
      }
      return
    }
    if (event.type === 'assistant/message') {
      if (!state.activeQaId) return
      const text = contentText(data.message?.content)
      if (text) {
        state.raw = text
        state.stream = text
      }
      return
    }
    if (event.type === 'turn/end') {
      const reason = data.reason?.kind || 'completed'
      const qaId = state.activeQaId
      const raw = state.raw || this.streams.get(qaId) || ''
      state.currentTurn = 0
      state.activeQaId = null
      state.raw = ''
      state.stream = ''
      if (!qaId) return
      this.streams.delete(qaId)
      const wasCancelled = this.cancelRequested.delete(qaId)
      if (wasCancelled || reason === 'aborted' && wasCancelled) {
        this.store.removeQa(sessionId, qaId)
        this.fail(sessionId, qaId, 'cancelled', '已停止')
        return
      }
      if (reason === 'error' || reason === 'blocked') {
        this.store.removeQa(sessionId, qaId)
        const message = data.reason?.error?.message || '模型回答失败'
        this.fail(sessionId, qaId, 'upstream_error', message)
        return
      }
      if (!raw.trim() && reason !== 'max-tokens' && reason !== 'interrupted') {
        this.store.removeQa(sessionId, qaId)
        this.fail(sessionId, qaId, 'empty', '这次模型没有返回内容')
        return
      }
      const blocks = parseAnswer(raw)
      this.store.finishQa(sessionId, qaId, {
        blocks,
        raw,
        status: reason,
        interrupted: reason === 'max-tokens' || reason === 'interrupted',
      })
    }
  }

  onAssistantStream(payload) {
    const agent = payload?.agent
    const sessionId = String(agent?.id || agent?.session?.id || '')
    if (this.store.isClosed(sessionId)) return
    if (!validSessionId(sessionId) || !this.isLearnSession({ id: sessionId })) return
    const state = this.runtime.get(sessionId)
    if (!state?.activeQaId) return
    const frame = payload?.frame
    if (!frame) return
    if (frame.type === 'start') {
      state.stream = ''
      this.streams.set(state.activeQaId, '')
      return
    }
    if (frame.type === 'chunk' && frame.chunk?.type === 'text-delta' && typeof frame.chunk.text === 'string') {
      state.stream = (state.stream || '') + frame.chunk.text
      if (state.stream.length > 300000) state.stream = state.stream.slice(-300000)
      this.streams.set(state.activeQaId, state.stream)
    }
  }

  // ---------- asking / stopping ----------

  async ask(sessionId, body) {
    if (!validSessionId(sessionId)) throw Object.assign(new Error('会话 id 不对。'), { status: 400 })
    const question = cleanText(body?.q ?? body?.question ?? body?.text, 6000)
    if (!question) throw Object.assign(new Error('问题不能为空。'), { status: 400 })
    const ensured = await this.ensure(sessionId)
    if (!ensured.learn) throw Object.assign(new Error('这个会话不是学习模式。'), { status: 409 })
    const controller = this.service('sessionController')
    if (!controller || typeof controller.prompt !== 'function') throw new Error('当前 DSH 没有可用的会话服务。')
    const resolved = await controller.resolveAgent(sessionId)
    if (resolved?.error) throw resolved.error
    const agent = resolved?.agent
    if (!agent) throw new Error('找不到这个 DSH 会话。')
    if (this.presetOf(agent) !== 'learn') throw Object.assign(new Error('这个会话不是学习模式。'), { status: 409 })
    const project = this.store.get(sessionId)
    let thread = typeof body?.thread === 'string' ? body.thread.trim() : ''
    if (!validThread(thread)) throw Object.assign(new Error('备注页 id 不对。'), { status: 400 })
    let anchor = null
    if (body?.anchor && typeof body.anchor === 'object') {
      const source = qaById(project, body.anchor.qa)
      if (!source) throw Object.assign(new Error('选中的原回答找不到了。'), { status: 400 })
      anchor = {
        qa: source.id,
        start: Math.max(0, Math.floor(Number(body.anchor.start) || 0)),
        end: Math.max(0, Math.floor(Number(body.anchor.end) || 0)),
        text: cleanText(body.anchor.text, 4000),
      }
      if (!thread) thread = `t${Date.now().toString(36)}${randomUUID().slice(0, 4)}`
    }
    let retell = null
    if (body?.retell && typeof body.retell.qa === 'string') {
      const source = qaById(project, body.retell.qa)
      if (!source) throw Object.assign(new Error('要复述的回答找不到了。'), { status: 400 })
      retell = { qa: source.id }
      if (!thread) thread = `r${Date.now().toString(36)}${randomUUID().slice(0, 4)}`
      if (qasOnPage(project, thread).length) retell = null
    }
    if (thread && !anchor && !retell && !qasOnPage(project, thread).length) {
      throw Object.assign(new Error('找不到这条备注页。'), { status: 400 })
    }
    let qa
    try {
      qa = this.store.createQa(sessionId, {
        id: body?.id,
        q: question,
        thread,
        anchor,
        retell,
        card: body?.card === true,
        quote: body?.quote,
      })
    } catch (error) {
      throw Object.assign(error, { status: error.status || 400 })
    }
    this.queueOf(sessionId).push({ qaId: qa.id, question })
    const requestId = `learn-${randomUUID()}`
    try {
      await controller.prompt({
        requestId,
        sessionId,
        mode: 'queue',
        content: [{ type: 'text', text: question }],
      }, AbortSignal.timeout(60000))
    } catch (error) {
      if (!this.store.isClosed(sessionId)) {
        this.store.removeQa(sessionId, qa.id)
        const queue = this.queueOf(sessionId)
        const index = queue.findIndex((entry) => entry.qaId === qa.id)
        if (index >= 0) queue.splice(index, 1)
        this.fail(sessionId, qa.id, 'upstream_error', error?.message || '发送失败')
      }
      throw error
    }
    return { ok: true, qa: { ...qa, streamText: '' } }
  }

  async cancel(sessionId, qaId) {
    if (!validSessionId(sessionId) || typeof qaId !== 'string') throw Object.assign(new Error('参数不对。'), { status: 400 })
    const ensured = await this.ensure(sessionId)
    if (!ensured.learn) throw Object.assign(new Error('这个会话不是学习模式。'), { status: 409 })
    const { project, qa } = this.store.findQa(sessionId, qaId)
    if (!project || !qa) return { ok: true, removed: false }
    const controller = this.service('sessionController')
    const state = this.runtime.get(sessionId)
    const active = state && state.activeQaId === qaId
    this.cancelRequested.add(qaId)
    this.store.removeQa(sessionId, qaId)
    this.streams.delete(qaId)
    const queue = this.queueOf(sessionId)
    const index = queue.findIndex((entry) => entry.qaId === qaId)
    if (index >= 0) queue.splice(index, 1)
    if (active) {
      if (state) { state.activeQaId = null; state.raw = ''; state.stream = '' }
      try { controller?.cancel?.({ sessionId }) } catch { /* best effort */ }
    } else if (typeof controller?.state === 'function' && typeof controller?.updateQueue === 'function') {
      try {
        const live = await controller.state({ sessionId })
        const item = (live?.queue || []).find((entry) => contentText(entry.content) === qa.q)
        if (item) await controller.updateQueue({ sessionId, itemId: item.id, action: { kind: 'remove' } })
      } catch { /* best effort */ }
    }
    this.fail(sessionId, qaId, 'cancelled', '已停止')
    return { ok: true, removed: true }
  }

  // ---------- HTTP handlers ----------

  async handleEnsure(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
      sendJson(res, 200, await this.ensure(sessionId))
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'ensure', message: String(error?.message || error) })
    }
  }

  async handleState(req, res) {
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'method' })
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    const sessionId = url.searchParams.get('sessionId') || ''
    if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
    const project = this.store.get(sessionId)
    if (!project) return sendJson(res, 200, { ok: true, sessionId, project: null })
    const runtime = this.runtime.get(sessionId)
    const qas = project.qas.map((qa) => {
      if (!qa.pending) return qa
      let status = 'queued'
      if (runtime && runtime.activeQaId === qa.id) status = 'running'
      else if (!this.queueOf(sessionId).some((entry) => entry.qaId === qa.id) && this.queueOf(sessionId).length) status = 'queued'
      return { ...qa, status, streamText: this.streams.get(qa.id) || (runtime && runtime.activeQaId === qa.id ? runtime.stream || '' : '') }
    })
    const failures = {}
    const map = this.failed.get(sessionId)
    if (map) for (const [id, value] of map) failures[id] = value
    sendJson(res, 200, {
      ok: true,
      sessionId,
      project: {
        ...project,
        qas,
        marks: this.store.derivedMarks(project),
        trashCount: project.trash.length,
      },
      failures,
    })
  }

  async handleAsk(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
      sendJson(res, 200, await this.ask(sessionId, body))
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'ask', code: error?.code, message: String(error?.message || error) })
    }
  }

  async handleCancel(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const id = typeof body?.id === 'string' ? body.id : ''
      if (!validSessionId(sessionId) || !id) return sendJson(res, 400, { error: 'cancel' })
      sendJson(res, 200, await this.cancel(sessionId, id))
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'cancel', message: String(error?.message || error) })
    }
  }

  async handleQaUpdate(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const id = typeof body?.id === 'string' ? body.id : ''
      if (!validSessionId(sessionId) || !id) return sendJson(res, 400, { error: 'qa' })
      const { project, qa } = this.store.findQa(sessionId, id)
      if (!project || !qa) return sendJson(res, 404, { error: 'qa' })
      if (qa.pending) return sendJson(res, 409, { error: 'pending' })
      const patch = body?.patch && typeof body.patch === 'object' ? body.patch : {}
      const updated = this.store.patchQa(sessionId, id, {
        marks: patch.marks,
        qmarks: patch.qmarks,
        color: patch.color,
      })
      sendJson(res, 200, { ok: true, qa: updated })
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'qa', message: String(error?.message || error) })
    }
  }

  async handleQaDelete(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const ids = Array.isArray(body?.ids) ? body.ids.filter((id) => typeof id === 'string') : []
      if (!validSessionId(sessionId) || !ids.length) return sendJson(res, 400, { error: 'ids' })
      if (!this.store.has(sessionId)) return sendJson(res, 404, { error: 'project' })
      const count = this.store.deleteQas(sessionId, ids)
      const project = this.store.get(sessionId)
      sendJson(res, 200, { ok: true, count, undoCount: project ? project.trash.length : 0 })
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'delete', message: String(error?.message || error) })
    }
  }

  async handleKept(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const id = typeof body?.id === 'string' ? body.id : ''
      const index = Number(body?.index)
      if (!validSessionId(sessionId) || !id || !Number.isInteger(index)) return sendJson(res, 400, { error: 'kept' })
      if (!this.store.has(sessionId)) return sendJson(res, 404, { error: 'project' })
      const block = this.store.setKept(sessionId, id, index, body?.kept === true || body?.kept === 1)
      sendJson(res, 200, { ok: true, kept: !!(block && block.kept) })
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'kept', message: String(error?.message || error) })
    }
  }

  async handleUndo(req, res) {
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    const querySession = url.searchParams.get('sessionId') || ''
    if (req.method === 'GET') {
      if (!validSessionId(querySession)) return sendJson(res, 400, { error: 'sessionId' })
      const project = this.store.get(querySession)
      const count = project ? project.trash.length : 0
      return sendJson(res, 200, { ok: true, count, files: Array.from({ length: count }, (_, i) => ({ index: i })) })
    }
    if (req.method === 'POST') {
      try {
        const body = await readJsonBody(req)
        const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
        if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
        if (!this.store.has(sessionId)) return sendJson(res, 404, { error: 'project' })
        sendJson(res, 200, { ok: true, restored: this.store.undoDelete(sessionId) })
      } catch (error) {
        sendJson(res, errorStatus(error), { error: 'undo', message: String(error?.message || error) })
      }
      return
    }
    sendJson(res, 405, { error: 'method' })
  }

  async handleTitle(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
      if (!this.store.has(sessionId)) return sendJson(res, 404, { error: 'project' })
      const title = this.store.rename(sessionId, body?.title)
      sendJson(res, 200, { ok: true, title })
    } catch (error) {
      sendJson(res, errorStatus(error, 400), { error: 'title', message: String(error?.message || error) })
    }
  }

  async handleFile(req, res) {
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'method' })
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    const sessionId = url.searchParams.get('sessionId') || ''
    const name = url.searchParams.get('name') || ''
    if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
    try {
      sendJson(res, 200, { ok: true, ...this.store.readFile(sessionId, name) })
    } catch {
      sendJson(res, 404, { error: 'not_found' })
    }
  }

  // Legacy unanchored mark routes are kept for old cards/highlight compatibility.
  async handleMark(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const text = cleanText(body?.text, 4000)
      if (!validSessionId(sessionId) || !text) return sendJson(res, 400, { error: 'mark' })
      const ensured = await this.ensure(sessionId)
      if (!ensured.learn) return sendJson(res, 409, { error: 'not_learn' })
      const project = this.store.get(sessionId)
      const existing = project.legacyMarks.find((mark) => mark.text === text)
      if (existing) return sendJson(res, 200, { ok: true, mark: existing, created: false })
      const mark = { text, source: body?.source === 'view' ? 'view' : 'chat', at: new Date().toISOString() }
      this.store.update(sessionId, (value) => {
        value.legacyMarks.push(mark)
        if (value.legacyMarks.length > 500) value.legacyMarks = value.legacyMarks.slice(-500)
      })
      sendJson(res, 200, { ok: true, mark, created: true })
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'mark', message: String(error?.message || error) })
    }
  }

  async handleMarkDelete(req, res) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method' })
    try {
      const body = await readJsonBody(req)
      const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : ''
      const text = cleanText(body?.text, 4000)
      if (!validSessionId(sessionId)) return sendJson(res, 400, { error: 'sessionId' })
      if (!this.store.has(sessionId)) return sendJson(res, 404, { error: 'project' })
      let removed = false
      this.store.update(sessionId, (project) => {
        const before = project.legacyMarks.length
        project.legacyMarks = project.legacyMarks.filter((mark) => (body?.id ? mark.at !== body.id : mark.text !== text))
        removed = project.legacyMarks.length !== before
      })
      sendJson(res, 200, { ok: true, removed })
    } catch (error) {
      sendJson(res, errorStatus(error), { error: 'mark', message: String(error?.message || error) })
    }
  }

  async handleVendor(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'method' })
    const url = new URL(req.url || '/', 'http://127.0.0.1')
    const rel = decodeURIComponent(url.pathname.slice(ROUTES.vendor.length)).replace(/^\/+/, '')
    const base = path.join(PLUGIN_DIR, 'vendor')
    const target = path.resolve(base, rel)
    if (!rel || !target.startsWith(base + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return sendJson(res, 404, { error: 'not_found' })
    }
    const ext = path.extname(target).toLowerCase()
    const mime = {
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
      '.ttf': 'font/ttf',
      '.svg': 'image/svg+xml',
      '.txt': 'text/plain; charset=utf-8',
      '.md': 'text/plain; charset=utf-8',
    }[ext] || 'application/octet-stream'
    const data = fs.readFileSync(target)
    res.writeHead(200, { 'content-type': mime, 'content-length': data.length, 'cache-control': 'public, max-age=3600' })
    if (req.method === 'HEAD') res.end()
    else res.end(data)
  }
}

export const inject = ['webServer', 'systemPrompt']

export function apply(ctx) {
  const logFile = path.join(DSH_HOME, 'learn-mode', 'host.log')
  const pushLog = (line) => {
    try {
      fs.mkdirSync(path.dirname(logFile), { recursive: true })
      fs.appendFileSync(logFile, `${new Date().toISOString()} ${line}\n`, 'utf8')
    } catch { /* logging must never break the host */ }
  }
  const spec = fs.readFileSync(path.join(PLUGIN_DIR, 'prompt.md'), 'utf8')
  const store = new ProjectStore(DEFAULT_DATA_ROOT)
  const host = new LearnHost({ ctx, store, spec, log: pushLog })

  ctx.effect(() => () => host.close(), 'learn-mode: 会话事件')
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'learn-mode',
    order: 890,
    text: (context) => host.promptTextForSession(context?.session),
  }), 'learn-mode: 回答格式')

  const register = (pathname, handler, label, kind = 'exact') => {
    ctx.effect(() => ctx.webServer.register({
      kind,
      path: pathname,
      handler: (req, res) => handler(req, res),
    }), label)
  }
  register(ROUTES.ensure, (req, res) => host.handleEnsure(req, res), 'learn-mode: 准备项目')
  register(ROUTES.state, (req, res) => host.handleState(req, res), 'learn-mode: 读取项目')
  register(ROUTES.ask, (req, res) => host.handleAsk(req, res), 'learn-mode: 提问')
  register(ROUTES.cancel, (req, res) => host.handleCancel(req, res), 'learn-mode: 停止回答')
  register(ROUTES.qaUpdate, (req, res) => host.handleQaUpdate(req, res), 'learn-mode: 更新问答')
  register(ROUTES.qaDelete, (req, res) => host.handleQaDelete(req, res), 'learn-mode: 删除问答')
  register(ROUTES.kept, (req, res) => host.handleKept(req, res), 'learn-mode: 思维模型')
  register(ROUTES.undo, (req, res) => host.handleUndo(req, res), 'learn-mode: 撤回删除')
  register(ROUTES.title, (req, res) => host.handleTitle(req, res), 'learn-mode: 重命名')
  register(ROUTES.file, (req, res) => host.handleFile(req, res), 'learn-mode: 读取资料')
  register(ROUTES.mark, (req, res) => host.handleMark(req, res), 'learn-mode: 标记重点')
  register(ROUTES.markDelete, (req, res) => host.handleMarkDelete(req, res), 'learn-mode: 删除重点')
  register(ROUTES.vendor, (req, res) => host.handleVendor(req, res), 'learn-mode: 本地库资源', 'prefix')
}
