// One learning project per DSH session. Files live under the standalone
// DSH_HOME/learn-mode tree and never inside the old Vibe Learning data.
import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'

export const SESSION_ID = /^[A-Za-z0-9_-]{1,120}$/
export const PROJECT_VERSION = 2
export const VIEW_KINDS = [
  'draw', 'steps', 'tree', 'web', 'flow', 'compare', 'cause',
  'analogy', 'layers', 'instance', 'timeline', 'scale', 'formula',
]
export const COLOR_TAGS = new Set([
  'red', 'pink', 'coral', 'orange', 'brown', 'sand', 'lime', 'green', 'mint',
  'teal', 'cyan', 'sky', 'indigo', 'violet', 'purple', 'magenta', 'gray', 'slate',
])

export function validSessionId(value) {
  return typeof value === 'string' && SESSION_ID.test(value)
}

export function cleanText(value, max = 4000) {
  return String(value ?? '').replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim().slice(0, max)
}

export function newId(prefix = 'q') {
  return `${prefix}${Date.now().toString(36)}${randomUUID().replace(/-/g, '').slice(0, 8)}`
}

function defaultProject(sessionId) {
  const now = new Date().toISOString()
  return {
    version: PROJECT_VERSION,
    sessionId,
    title: '学习项目',
    createdAt: now,
    updatedAt: now,
    qas: [],
    trash: [],
    legacyMarks: [],
  }
}

// Version 1 stored flat turns and unanchored highlights. Keep those readable as
// root-page QAs, but never fabricate anchors for highlights without a position.
export function migrateV1(old, sessionId) {
  const project = defaultProject(sessionId)
  project.createdAt = old.createdAt || project.createdAt
  project.title = typeof old.title === 'string' && old.title.trim() ? old.title : project.title
  project.qas = (Array.isArray(old.turns) ? old.turns : []).map((turn, index) => ({
    id: newId('q'),
    at: turn.at || new Date().toISOString(),
    q: cleanText(turn.question || `第 ${index + 1} 轮`, 600) || `第 ${index + 1} 轮`,
    thread: '',
    blocks: turn.answer ? [{ t: 'text', md: String(turn.answer) }] : [],
    raw: String(turn.answer || ''),
    marks: [],
    qmarks: [],
    pending: false,
    completed: true,
    status: turn.status || 'completed',
  }))
  project.legacyMarks = (Array.isArray(old.marks) ? old.marks : [])
    .filter((mark) => mark && typeof mark.text === 'string' && mark.text.trim())
    .map((mark) => ({ text: cleanText(mark.text, 4000), source: mark.source === 'view' ? 'view' : 'chat', at: mark.at || project.createdAt }))
  return project
}

function cleanRangeMark(raw) {
  if (!raw || typeof raw !== 'object') return null
  const text = cleanText(raw.text, 4000)
  const start = Number(raw.start)
  const end = Number(raw.end)
  if (!text || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) return null
  return { start: Math.floor(start), end: Math.floor(end), text }
}

export class ProjectStore {
  constructor(root) {
    if (!root) throw new Error('ProjectStore needs a data root')
    this.root = path.resolve(root)
    this.closed = new Set()
    fs.mkdirSync(path.join(this.root, 'projects'), { recursive: true })
  }

  dirFor(sessionId) {
    if (!validSessionId(sessionId)) throw new Error('invalid session id')
    return path.join(this.root, 'projects', sessionId)
  }

  fileFor(sessionId) {
    return path.join(this.dirFor(sessionId), 'project.json')
  }

  isClosed(sessionId) {
    return this.closed.has(sessionId)
  }

  has(sessionId) {
    try {
      return fs.existsSync(this.fileFor(sessionId))
    } catch {
      return false
    }
  }

  read(sessionId) {
    try {
      const parsed = JSON.parse(fs.readFileSync(this.fileFor(sessionId), 'utf8'))
      if (!parsed || typeof parsed !== 'object') return null
      if (parsed.version === 1 && Array.isArray(parsed.turns)) {
        const migrated = migrateV1(parsed, sessionId)
        this.save(sessionId, migrated)
        return migrated
      }
      if (parsed.version !== PROJECT_VERSION || !Array.isArray(parsed.qas) || !Array.isArray(parsed.trash)) return null
      if (!Array.isArray(parsed.legacyMarks)) parsed.legacyMarks = []
      return parsed
    } catch {
      return null
    }
  }

  get(sessionId) {
    return this.has(sessionId) ? this.read(sessionId) : null
  }

  ensure(sessionId) {
    if (this.closed.has(sessionId)) {
      throw Object.assign(new Error('这个学习项目已随会话归档删除。'), { code: 'project_deleted', status: 409 })
    }
    const dir = this.dirFor(sessionId)
    const file = this.fileFor(sessionId)
    fs.mkdirSync(path.join(dir, 'files'), { recursive: true })
    let project = this.read(sessionId)
    const created = project === null
    if (created) {
      project = defaultProject(sessionId)
      this.save(sessionId, project)
    }
    return { project, created, dir }
  }

  save(sessionId, project) {
    if (this.closed.has(sessionId)) {
      throw Object.assign(new Error('这个学习项目已随会话归档删除。'), { code: 'project_deleted', status: 409 })
    }
    const file = this.fileFor(sessionId)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    project.updatedAt = new Date().toISOString()
    const temp = `${file}.${process.pid}.${Date.now()}.tmp`
    fs.writeFileSync(temp, `${JSON.stringify(project, null, 2)}\n`, 'utf8')
    fs.renameSync(temp, file)
    return project
  }

  deleteProject(sessionId) {
    if (!validSessionId(sessionId)) return false
    this.closed.add(sessionId)
    const dir = this.dirFor(sessionId)
    const existed = fs.existsSync(dir)
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    return existed
  }

  reopen(sessionId) {
    if (validSessionId(sessionId)) this.closed.delete(sessionId)
  }

  update(sessionId, change) {
    const { project } = this.ensure(sessionId)
    const result = change(project)
    this.save(sessionId, project)
    return result
  }

  rename(sessionId, rawTitle) {
    const title = cleanText(rawTitle, 80)
    if (!title) throw Object.assign(new Error('名字不能为空。'), { status: 400 })
    this.update(sessionId, (project) => { project.title = title })
    return title
  }

  createQa(sessionId, fields = {}) {
    const q = cleanText(fields.q, 6000)
    if (!q) throw new Error('问题不能为空')
    const customId = typeof fields.id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(fields.id) ? fields.id : ''
    const thread = typeof fields.thread === 'string' ? fields.thread.trim().slice(0, 80) : ''
    const rawAnchor = fields.anchor && typeof fields.anchor === 'object' ? fields.anchor : null
    const anchor = rawAnchor && typeof rawAnchor.qa === 'string' && rawAnchor.qa
      ? {
          qa: rawAnchor.qa.slice(0, 80),
          start: Number.isFinite(Number(rawAnchor.start)) ? Math.max(0, Math.floor(Number(rawAnchor.start))) : 0,
          end: Number.isFinite(Number(rawAnchor.end)) ? Math.max(0, Math.floor(Number(rawAnchor.end))) : 0,
          text: cleanText(rawAnchor.text, 4000),
        }
      : null
    const retell = fields.retell && typeof fields.retell.qa === 'string'
      ? { qa: fields.retell.qa.slice(0, 80) }
      : null
    const qa = {
      id: customId || newId('q'),
      at: new Date().toISOString(),
      q,
      thread,
      blocks: [],
      raw: '',
      marks: [],
      qmarks: [],
      pending: true,
      completed: false,
      status: 'queued',
      card: fields.card === true,
    }
    const quote = cleanText(fields.quote, 4000)
    if (quote) qa.quote = quote
    if (anchor) qa.anchor = anchor
    if (retell) qa.retell = retell
    this.update(sessionId, (project) => {
      project.qas.push(qa)
      project.trash = []
      if (!project.title || project.title === '学习项目') {
        project.title = `学习：${q.replace(/\s+/g, ' ').slice(0, 24)}`
      }
    })
    return qa
  }

  findQa(sessionId, id) {
    const project = this.get(sessionId)
    if (!project) return { project: null, qa: null }
    return { project, qa: project.qas.find((item) => item.id === id) || null }
  }

  patchQa(sessionId, id, patch = {}) {
    let outcome = null
    this.update(sessionId, (project) => {
      const qa = project.qas.find((item) => item.id === id)
      if (!qa) return
      if (Array.isArray(patch.marks)) {
        qa.marks = patch.marks.map(cleanRangeMark).filter(Boolean).sort((a, b) => a.start - b.start)
      }
      if (Array.isArray(patch.qmarks)) {
        qa.qmarks = patch.qmarks.map(cleanRangeMark).filter(Boolean).sort((a, b) => a.start - b.start)
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'color')) {
        if (patch.color && COLOR_TAGS.has(patch.color)) qa.color = patch.color
        else delete qa.color
      }
      outcome = qa
    })
    return outcome
  }

  setKept(sessionId, id, index, kept) {
    let outcome = null
    this.update(sessionId, (project) => {
      const qa = project.qas.find((item) => item.id === id)
      const block = qa && Array.isArray(qa.blocks) ? qa.blocks[Number(index)] : null
      if (!block || block.t !== 'view') return
      if (kept) block.kept = new Date().toISOString()
      else delete block.kept
      outcome = block
    })
    return outcome
  }

  finishQa(sessionId, id, patch = {}) {
    let outcome = null
    this.update(sessionId, (project) => {
      const qa = project.qas.find((item) => item.id === id)
      if (!qa) return
      if (Array.isArray(patch.blocks)) qa.blocks = patch.blocks
      if (typeof patch.raw === 'string') qa.raw = patch.raw
      qa.pending = false
      qa.completed = true
      qa.status = patch.status || 'completed'
      if (patch.interrupted) qa.interrupted = true
      delete qa.card
      outcome = qa
    })
    return outcome
  }

  removeQa(sessionId, id) {
    let removed = null
    this.update(sessionId, (project) => {
      const index = project.qas.findIndex((item) => item.id === id)
      if (index >= 0) removed = project.qas.splice(index, 1)[0]
    })
    return removed
  }

  deleteQas(sessionId, ids) {
    const wanted = new Set((Array.isArray(ids) ? ids : []).filter((id) => typeof id === 'string'))
    let count = 0
    this.update(sessionId, (project) => {
      const keep = []
      for (const qa of project.qas) {
        if (wanted.has(qa.id)) {
          if (qa.pending) { keep.push(qa); continue }
          project.trash.push({ removedAt: new Date().toISOString(), qa })
          count += 1
        } else keep.push(qa)
      }
      project.qas = keep
    })
    return count
  }

  undoDelete(sessionId) {
    let restored = 0
    this.update(sessionId, (project) => {
      const have = new Set(project.qas.map((qa) => qa.id))
      for (const entry of project.trash) {
        if (entry && entry.qa && !have.has(entry.qa.id)) {
          project.qas.push(entry.qa)
          have.add(entry.qa.id)
          restored += 1
        }
      }
      project.trash = []
      project.qas.sort((a, b) => String(a.at).localeCompare(String(b.at)))
    })
    return restored
  }

  readFile(sessionId, rawName) {
    const name = String(rawName || '').replace(/\\/g, '/').replace(/^\.?\/?files\//, '')
    if (!name || name.includes('..') || name.startsWith('/') || name.includes('\0')) throw new Error('not_found')
    const base = path.join(this.dirFor(sessionId), 'files')
    const target = path.resolve(base, name)
    if (!target.startsWith(base + path.sep)) throw new Error('not_found')
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) throw new Error('not_found')
    return { name, text: fs.readFileSync(target, 'utf8') }
  }

  // Flat view used by the in-chat highlighter and fallback prompt list.
  derivedMarks(project) {
    const out = []
    for (const qa of project?.qas || []) {
      for (const [field, source] of [['marks', 'chat'], ['qmarks', 'question']]) {
        for (const mark of Array.isArray(qa[field]) ? qa[field] : []) {
          if (mark && mark.text) out.push({ id: `${qa.id}:${field}:${mark.start}`, qaId: qa.id, text: mark.text, source, at: qa.at })
        }
      }
    }
    for (const mark of project?.legacyMarks || []) {
      out.push({ id: `legacy:${mark.at}:${mark.text.slice(0, 8)}`, qaId: '', text: mark.text, source: mark.source, at: mark.at })
    }
    return out
  }
}
