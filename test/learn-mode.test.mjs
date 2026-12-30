// Standalone Learn mode tests: v2 page model, answer parsing, per-question
// context, DSH event capture, ask/cancel/delete/undo routes, and independence.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import { ProjectStore, validSessionId } from '../store.js'
import { parseAnswer, buildQuestionContext, summarizeAnswer } from '../learning.js'
import { LearnHost } from '../index.js'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SPEC = fs.readFileSync(path.join(ROOT, 'prompt.md'), 'utf8')

function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-learn-mode-'))
  t.after(() => { fs.rmSync(dir, { recursive: true, force: true }) })
  return dir
}

function fakeHost(sessionId = 'session-learn-1', preset = 'learn') {
  const listeners = new Map()
  const prompts = []
  const cwdCalls = []
  const cancelCalls = []
  const queueCalls = []
  const session = { id: sessionId, header: { agentPreset: preset }, events: [] }
  const agent = { id: sessionId, session, ctx: {}, status: 'idle' }
  const ctx = {
    on(name, handler) {
      if (!listeners.has(name)) listeners.set(name, [])
      listeners.get(name).push(handler)
      return () => {
        const list = listeners.get(name) || []
        const index = list.indexOf(handler)
        if (index >= 0) list.splice(index, 1)
      }
    },
    get(name) {
      if (name === 'agentPresets') return { presetForSession: () => preset }
      if (name === 'sessionController') {
        return {
          resolveAgent: async (id) => (String(id) === sessionId ? { agent } : { error: new Error('missing') }),
          prompt: async (request) => { prompts.push(request); return { accepted: true } },
          cancel: (request) => { cancelCalls.push(request); return { acknowledged: true } },
          state: async () => ({ queue: [] }),
          updateQueue: async (request) => { queueCalls.push(request); return { accepted: true } },
        }
      }
      if (name === 'workingDirectory') return { set: async (target, dir) => { cwdCalls.push({ target, dir }) } }
      return undefined
    },
    emit(name, ...args) {
      for (const handler of [...(listeners.get(name) || [])]) handler(...args)
    },
    listenerCount(name) { return (listeners.get(name) || []).length },
  }
  return { ctx, session, agent, prompts, cwdCalls, cancelCalls, queueCalls }
}

const SAMPLE_ANSWER = [
  '先给结论：慢开始先少量试探，再逐轮加倍。',
  '',
  '```learn-view',
  JSON.stringify({
    kind: 'steps', title: '每轮窗口翻倍', alt: '发送窗口逐轮扩大',
    steps: [{ say: '第 1 轮只发 1 个' }, { say: '确认回来窗口变 2' }, { say: '下一轮变 4' }],
    svg: '<svg viewBox="0 0 600 360"><g data-step="1"><text>第 1 轮发 1 个</text></g><g data-step="2"><text>窗口变成 2</text></g><g data-step="3"><text>窗口变成 4</text></g></svg>',
  }),
  '```',
  '',
  '所以关键是确认回来以后才增长。',
].join('\n')

function emitTurn(fake, turn, question, raw, reason = 'completed') {
  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: question }] } })
  fake.ctx.emit('session/event', fake.session, { type: 'assistant/message', data: { turn, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: raw }] } } })
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn, reason: { kind: reason } } })
}

test('store: v2 pages, marks, kept, trash undo and validated ids', (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  assert.equal(validSessionId('session-abc_1'), true)
  assert.equal(validSessionId('../outside'), false)

  const { project, created, dir } = store.ensure('session-a')
  assert.equal(created, true)
  assert.equal(project.version, 2)
  assert.equal(project.title, '学习项目')
  assert.equal(dir, path.join(root, 'projects', 'session-a'))
  assert.equal(fs.existsSync(path.join(dir, 'files')), true)

  const qa = store.createQa('session-a', { q: '什么是慢开始？', id: 'qclient1' })
  assert.equal(qa.id, 'qclient1')
  assert.equal(store.get('session-a').title, '学习：什么是慢开始？')
  assert.equal(store.get('session-a').qas.length, 1)
  store.patchQa('session-a', qa.id, {
    marks: [{ start: 5, end: 12, text: '每轮窗口翻倍' }, { start: 1, end: 2, text: '好' }],
    qmarks: [{ start: 0, end: 2, text: '什么' }],
    color: 'red',
  })
  const marked = store.get('session-a').qas[0]
  assert.equal(marked.marks.length, 2)
  assert.equal(marked.marks[0].start, 1)
  assert.equal(marked.qmarks.length, 1)
  assert.equal(marked.color, 'red')
  store.patchQa('session-a', qa.id, { color: '' })
  assert.equal(store.get('session-a').qas[0].color, undefined)

  store.finishQa('session-a', qa.id, { raw: SAMPLE_ANSWER, blocks: parseAnswer(SAMPLE_ANSWER) })
  assert.equal(store.get('session-a').qas[0].pending, false)
  assert.equal(store.get('session-a').qas[0].blocks[1].t, 'view')
  assert.equal(store.setKept('session-a', qa.id, 1, true).kept.length > 0, true)
  store.setKept('session-a', qa.id, 1, false)
  assert.equal(store.get('session-a').qas[0].blocks[1].kept, undefined)

  const child = store.createQa('session-a', { q: '进一步问', thread: 'note1', anchor: { qa: qa.id, start: 1, end: 2, text: '先' } })
  store.finishQa('session-a', child.id, { raw: '回答', blocks: parseAnswer('回答') })
  const deleted = store.deleteQas('session-a', [child.id])
  assert.equal(deleted, 1)
  assert.equal(store.get('session-a').qas.length, 1)
  assert.equal(store.get('session-a').trash.length, 1)
  assert.equal(store.deleteQas('session-a', [qa.id]), 1)
  assert.equal(store.undoDelete('session-a'), 2)
  assert.equal(store.get('session-a').qas.length, 2)
  assert.equal(store.get('session-a').trash.length, 0)

  const fresh = store.createQa('session-b', { q: '另一会话' })
  store.finishQa('session-b', fresh.id, { raw: '隔离', blocks: parseAnswer('隔离') })
  assert.equal(store.get('session-b').qas.length, 1)
  assert.equal(store.get('session-a').qas.length, 2)
})

test('store: migrates v1 turns and unanchored marks without inventing anchors', (t) => {
  const root = tempDir(t)
  const dir = path.join(root, 'projects', 'session-old')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'project.json'), JSON.stringify({
    version: 1, sessionId: 'session-old', title: '旧学习项目',
    createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    marks: [{ id: 'm1', text: '旧重点', source: 'chat', at: '2026-01-01T00:00:00.000Z' }],
    turns: [{ turn: 1, question: '旧问题', answer: '旧回答', at: '2026-01-01T00:00:00.000Z', completed: true, status: 'completed' }],
  }))
  const store = new ProjectStore(root)
  const project = store.get('session-old')
  assert.equal(project.version, 2)
  assert.equal(project.qas.length, 1)
  assert.equal(project.qas[0].q, '旧问题')
  assert.equal(project.qas[0].blocks[0].t, 'text')
  assert.equal(project.legacyMarks.length, 1)
  assert.equal(project.legacyMarks[0].text, '旧重点')
})

test('store: deleteProject permanently removes the project and blocks late writes', (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const { dir } = store.ensure('session-drop')
  const sibling = store.ensure('session-keep')
  fs.mkdirSync(path.join(dir, 'files'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'files', 'note.md'), '学习资料', 'utf8')
  store.createQa('session-drop', { q: '会被删除的问题' })
  store.deleteProject('session-drop')
  assert.equal(fs.existsSync(dir), false)
  assert.equal(store.get('session-drop'), null)
  assert.equal(store.isClosed('session-drop'), true)
  assert.throws(() => store.ensure('session-drop'), (error) => error.code === 'project_deleted' && error.status === 409)
  assert.equal(fs.existsSync(dir), false)
  assert.equal(fs.existsSync(sibling.dir), true)
  assert.equal(store.deleteProject('../outside'), false)

  store.reopen('session-drop')
  const fresh = store.ensure('session-drop')
  assert.equal(fresh.created, true)
  assert.equal(fresh.project.qas.length, 0)
  assert.equal(fs.existsSync(dir), true)
  assert.equal(store.isClosed('session-drop'), false)
})

test('parser: learn-view fences, saved marker, old JSON-line fallback and plain text', () => {
  const blocks = parseAnswer(SAMPLE_ANSWER)
  assert.equal(blocks.length, 3)
  assert.equal(blocks[0].t, 'text')
  assert.equal(blocks[1].t, 'view')
  assert.equal(blocks[1].kind, 'steps')
  assert.equal(blocks[1].steps.length, 3)
  assert.equal(blocks[2].t, 'text')
  const saved = parseAnswer('整理好了。\n\n```learn-saved\n{"path":"files/速查.md","note":"速查"}\n```')
  assert.equal(saved[1].t, 'saved')
  assert.equal(saved[1].path, 'files/速查.md')
  const old = parseAnswer('{"t":"text","md":"旧格式第一句"}\n{"t":"view","kind":"draw","title":"图","svg":"<svg></svg>"}\n{"t":"text","md":"旧格式收尾"}')
  assert.equal(old.length, 3)
  assert.equal(old[1].t, 'view')
  assert.equal(old[1].kind, 'draw')
  const broken = parseAnswer('只有文字。')
  assert.deepEqual(broken, [{ t: 'text', md: '只有文字。' }])
  assert.equal(parseAnswer('')[0], undefined)
})

test('context: note chain, marks, card hint, and retell brief travel to the prompt', (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  store.ensure('session-a')
  const source = store.createQa('session-a', { q: '什么是慢开始？' })
  store.finishQa('session-a', source.id, { raw: SAMPLE_ANSWER, blocks: parseAnswer(SAMPLE_ANSWER) })
  store.patchQa('session-a', source.id, { marks: [{ start: 1, end: 3, text: '慢开始' }] })
  const note = store.createQa('session-a', { q: '这个确认是什么意思？', thread: 'note1', anchor: { qa: source.id, start: 7, end: 9, text: '确认' }, card: true })
  const project = store.get('session-a')
  const context = buildQuestionContext(project, note)
  assert.match(context, /备注卡片/)
  assert.match(context, /选中了「确认」/)
  assert.match(context, /标黄了/)
  assert.match(context, /慢开始/)
  const retell = store.createQa('session-a', { q: '我理解的慢开始是每轮加一个', thread: 'r1', retell: { qa: source.id } })
  const retellContext = buildQuestionContext(store.get('session-a'), retell)
  assert.match(retellContext, /这是一页复述/)
  assert.match(retellContext, /他要复述的回答/)
  assert.match(retellContext, /你讲的模型|原来的回答/)
})

test('summary strips figures and keeps readable text', () => {
  const summary = summarizeAnswer(SAMPLE_ANSWER)
  assert.equal(summary.includes('learn-view'), false)
  assert.equal(summary.includes('<svg'), false)
  assert.match(summary, /先给结论/)
  assert.match(summary, /关键是确认/)
  assert.equal(summarizeAnswer('```learn-view\n{"kind":"draw"}\n```'), '（图示）')
})

test('host: learn session gets independent project and cwd; other presets untouched', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost()
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  const info = await host.ensure('session-learn-1')
  assert.equal(info.learn, true)
  assert.equal(info.created, true)
  assert.equal(fake.cwdCalls.length, 1)
  assert.equal(fake.cwdCalls[0].dir, info.projectDir)
  const second = await host.ensure('session-learn-1')
  assert.equal(second.created, false)
  assert.equal(fake.cwdCalls.length, 1)
  assert.equal(host.promptTextForSession(fake.session), host.promptTextForSession(fake.session))

  const standard = fakeHost('session-standard-1', 'standard')
  const otherStore = new ProjectStore(path.join(root, 'other'))
  const other = new LearnHost({ ctx: standard.ctx, store: otherStore, spec: SPEC })
  t.after(() => other.close())
  assert.deepEqual(await other.ensure('session-standard-1'), { learn: false, preset: 'standard' })
  assert.equal(otherStore.get('session-standard-1'), null)
  assert.equal(standard.cwdCalls.length, 0)
  assert.equal(other.promptTextForSession(standard.session), '')
  await assert.rejects(() => other.ask('session-standard-1', { q: '你好' }), (error) => error.status === 409)
  assert.equal(standard.prompts.length, 0)
})

test('host: workspace ask queues the raw question and captures streamed final blocks', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost()
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  await host.ensure('session-learn-1')
  const asked = await host.ask('session-learn-1', { id: 'qclient2', q: '为什么会翻倍？', quote: '窗口每轮翻倍' })
  assert.equal(asked.ok, true)
  assert.equal(asked.qa.id, 'qclient2')
  assert.equal(asked.qa.pending, true)
  assert.equal(fake.prompts.length, 1)
  assert.equal(fake.prompts[0].mode, 'queue')
  assert.equal(fake.prompts[0].sessionId, 'session-learn-1')
  assert.equal(fake.prompts[0].content[0].text, '为什么会翻倍？')
  const pendingPrompt = host.promptTextForSession(fake.session)
  assert.match(pendingPrompt, /learn-view/)
  assert.match(pendingPrompt, /学习地图|学习页/)
  assert.match(pendingPrompt, /提问者选中的原文/)
  assert.match(pendingPrompt, /窗口每轮翻倍/)

  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn: 1 } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '为什么会翻倍？' }] } })
  fake.ctx.emit('agent/assistant-stream', { agent: { id: 'session-learn-1' }, frame: { type: 'start' } })
  fake.ctx.emit('agent/assistant-stream', { agent: { id: 'session-learn-1' }, frame: { type: 'chunk', chunk: { type: 'text-delta', text: '先给结论' } } })
  assert.match(host.streams.get('qclient2'), /先给结论/)
  fake.ctx.emit('session/event', fake.session, { type: 'assistant/message', data: { turn: 1, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: SAMPLE_ANSWER }] } } })
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } })
  const saved = store.get('session-learn-1').qas.find((qa) => qa.id === 'qclient2')
  assert.equal(saved.pending, false)
  assert.equal(saved.completed, true)
  assert.equal(saved.status, 'completed')
  assert.equal(saved.blocks[1].kind, 'steps')
  assert.equal(saved.quote, '窗口每轮翻倍')
  assert.equal(host.streams.has('qclient2'), false)

  await assert.rejects(() => host.ask('session-learn-1', { q: '   ' }), (error) => error.status === 400)
})

test('host: native composer messages become root QAs and interruption/error handling', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost('session-learn-2')
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  await host.ensure('session-learn-2')
  emitTurn(fake, 1, '原生提问', SAMPLE_ANSWER)
  let qas = store.get('session-learn-2').qas
  assert.equal(qas.length, 1)
  assert.equal(qas[0].q, '原生提问')
  assert.equal(qas[0].thread, '')
  assert.equal(qas[0].blocks.length, 3)

  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn: 2 } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '会失败的问题' }] } })
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 2, reason: { kind: 'error', error: { message: 'boom' } } } })
  qas = store.get('session-learn-2').qas
  assert.equal(qas.length, 1)
  assert.equal(host.failed.get('session-learn-2').size, 1)

  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn: 3 } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '截断的回答' }] } })
  fake.ctx.emit('session/event', fake.session, { type: 'assistant/message', data: { turn: 3, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: '收到半截' }] } } })
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 3, reason: { kind: 'max-tokens' } } })
  qas = store.get('session-learn-2').qas
  assert.equal(qas[1].interrupted, true)
  assert.equal(qas[1].blocks[0].md, '收到半截')

  host.close()
  assert.equal(fake.ctx.listenerCount('session/event'), 0)
  assert.equal(fake.ctx.listenerCount('agent/assistant-stream'), 0)
})

test('host: note/retell/card asks keep page context; cancel and queue removal route', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost('session-learn-3')
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  await host.ensure('session-learn-3')
  const source = store.createQa('session-learn-3', { q: '什么是慢开始？' })
  store.finishQa('session-learn-3', source.id, { raw: SAMPLE_ANSWER, blocks: parseAnswer(SAMPLE_ANSWER) })
  store.patchQa('session-learn-3', source.id, { marks: [{ start: 1, end: 2, text: '先' }] })

  const note = await host.ask('session-learn-3', { id: 'qnote', q: '这里确认是什么意思？', thread: 'note1', anchor: { qa: source.id, start: 0, end: 15, text: '先给结论：慢开始先少量' }, card: true })
  assert.equal(note.qa.thread, 'note1')
  assert.equal(note.qa.anchor.qa, source.id)
  assert.equal(note.qa.card, true)
  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn: 1 } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '这里确认是什么意思？' }] } })
  const notePrompt = host.promptTextForSession(fake.session)
  assert.match(notePrompt, /备注卡片/)
  assert.match(notePrompt, /选中了「先给结论：慢开始先少量」/)
  fake.ctx.emit('session/event', fake.session, { type: 'assistant/message', data: { turn: 1, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: '这是备注卡片回答' }] } } })
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } })

  const retell = await host.ask('session-learn-3', { id: 'qrt', q: '我理解的慢开始是每一轮只加一个', thread: 'retell1', retell: { qa: source.id } })
  assert.equal(retell.qa.retell.qa, source.id)
  fake.ctx.emit('session/event', fake.session, { type: 'turn/start', data: { turn: 2 } })
  fake.ctx.emit('session/event', fake.session, { type: 'user/message', data: { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '我理解的慢开始是每一轮只加一个' }] } })
  assert.match(host.promptTextForSession(fake.session), /这是一页复述/)
  assert.match(host.promptTextForSession(fake.session), /他要复述的回答/)

  // Cancel an active queued question: row is removed and the controller cancels the turn.
  const cancelResult = await host.cancel('session-learn-3', 'qrt')
  assert.equal(cancelResult.removed, true)
  assert.equal(store.get('session-learn-3').qas.some((qa) => qa.id === 'qrt'), false)
  assert.equal(fake.cancelCalls.length, 1)
  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 2, reason: { kind: 'aborted' } } })
})

test('host: mutations are whitelisted and scoped to the learning project', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost('session-learn-4')
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  await host.ensure('session-learn-4')
  const qa = store.createQa('session-learn-4', { q: '问题' })
  store.finishQa('session-learn-4', qa.id, { raw: SAMPLE_ANSWER, blocks: parseAnswer(SAMPLE_ANSWER) })
  const patched = store.patchQa('session-learn-4', qa.id, {
    marks: [{ start: 0, end: 1, text: '问' }], qmarks: [{ start: 0, end: 1, text: '问' }], color: 'blue',
    blocks: [{ t: 'text', md: '不能直接改' }], pending: false, raw: '不能直接改',
  })
  assert.equal(patched.color, undefined)
  assert.equal(patched.blocks.length, 3)
  assert.equal(patched.raw, SAMPLE_ANSWER)
  assert.equal(store.patchQa('session-learn-4', qa.id, { qmarks: [{ start: 0, end: 2, text: '问题' }] }).qmarks[0].text, '问题')
  assert.equal(store.patchQa('session-learn-4', qa.id, { color: 'purple' }).color, 'purple')
  assert.equal(store.setKept('session-learn-4', qa.id, 1, true).kept.length > 0, true)
  assert.equal(store.deleteQas('session-learn-4', [qa.id]), 1)
  assert.equal(store.undoDelete('session-learn-4'), 1)
  const restored = store.get('session-learn-4')
  assert.equal(restored.qas.length, 1)
  assert.equal(restored.trash.length, 0)
})

test('host: archiving removes learning data, ignores late events, and unarchive starts fresh', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost('session-learn-archive')
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  const info = await host.ensure('session-learn-archive')
  const qa = store.createQa('session-learn-archive', { q: '归档前的问答' })
  store.finishQa('session-learn-archive', qa.id, { raw: SAMPLE_ANSWER, blocks: parseAnswer(SAMPLE_ANSWER) })
  fs.mkdirSync(path.join(info.projectDir, 'files'), { recursive: true })
  fs.writeFileSync(path.join(info.projectDir, 'files', 'note.md'), '资料', 'utf8')
  const sibling = store.ensure('session-keep')
  host.fail('session-learn-archive', qa.id, 'upstream_error', '失败')
  const runtime = host.runtimeOf('session-learn-archive')
  runtime.activeQaId = qa.id
  host.queueOf('session-learn-archive').push({ qaId: qa.id, question: qa.q })
  host.streams.set(qa.id, '流式内容')
  host.cancelRequested.add(qa.id)

  fake.ctx.emit('workspace/session-archived', { sessionId: 'session-learn-archive' })
  assert.equal(fs.existsSync(info.projectDir), false)
  assert.equal(store.get('session-learn-archive'), null)
  assert.equal(store.isClosed('session-learn-archive'), true)
  assert.equal(host.runtime.has('session-learn-archive'), false)
  assert.equal(host.pendingQueues.has('session-learn-archive'), false)
  assert.equal(host.failed.has('session-learn-archive'), false)
  assert.equal(host.streams.has(qa.id), false)
  assert.equal(host.cancelRequested.has(qa.id), false)
  assert.equal(host.cwdPrepared.has('session-learn-archive'), false)
  assert.equal(fs.existsSync(sibling.dir), true)

  fake.ctx.emit('session/event', fake.session, { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } })
  fake.ctx.emit('agent/assistant-stream', { agent: { id: 'session-learn-archive' }, frame: { type: 'start' } })
  await assert.rejects(() => host.ensure('session-learn-archive'), (error) => error.code === 'project_deleted')
  await assert.rejects(() => host.ask('session-learn-archive', { q: '归档后还能问吗' }), (error) => error.status === 409)
  assert.equal(fs.existsSync(info.projectDir), false)

  fake.ctx.emit('workspace/session-unarchiving', { sessionId: 'session-learn-archive' })
  assert.equal(store.isClosed('session-learn-archive'), false)
  const restored = await host.ensure('session-learn-archive')
  assert.equal(restored.created, true)
  assert.equal(store.get('session-learn-archive').qas.length, 0)
  assert.equal(fake.cwdCalls.length, 2)
})

test('host: permanent session deletion removes every matching learning project', async (t) => {
  const root = tempDir(t)
  const store = new ProjectStore(root)
  const fake = fakeHost('session-learn-delete')
  const host = new LearnHost({ ctx: fake.ctx, store, spec: SPEC })
  t.after(() => host.close())
  const one = store.ensure('session-learn-delete')
  const two = store.ensure('session-learn-child')
  const keep = store.ensure('session-keep')
  fake.ctx.emit('workspace/session-deleted', { sessionIds: ['session-learn-delete', 'session-learn-child'] })
  assert.equal(fs.existsSync(one.dir), false)
  assert.equal(fs.existsSync(two.dir), false)
  assert.equal(store.isClosed('session-learn-delete'), true)
  assert.equal(store.isClosed('session-learn-child'), true)
  assert.equal(fs.existsSync(keep.dir), true)
  assert.equal(store.isClosed('session-keep'), false)
})

test('independence: plugin source calls no Vibe Learning service, URL, web project or browser tab', () => {
  const files = ['index.js', 'client.js', 'store.js', 'learning.js', 'prompt.md', 'package.json', 'cordis.patch.yml']
  for (const name of files) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8')
    assert.equal(text.includes('127.0.0.1:4178'), false, `${name} must not call the old learning server`)
    assert.equal(text.includes('serve.mjs'), false, `${name} must not start the old service`)
    assert.equal(text.includes('/api/new'), false, `${name} must not create old web projects`)
    assert.equal(text.includes('sidebarRight'), false, `${name} must not open a web tab`)
    assert.equal(/createElement\(['"]iframe|inner\.src\s*=/.test(text), false, `${name} must not embed a browser document`)
  }
  const patch = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /@local\/dsh-learn-mode/)
  assert.match(patch, /id: learn/)
  assert.match(patch, /name: 学习模式/)
  for (const tool of ['dsh-tool-pwsh', 'dsh-tool-fs', 'dsh-tool-web', 'dsh-tool-subagent', 'dsh-plan-mode']) {
    assert.match(patch, new RegExp(tool), `preset keeps ${tool}`)
  }
  const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.match(client, /mountLearnWorkspace/)
  assert.match(client, /conversation\.session\.header\.utilities/)
  assert.match(client, /conversation\.chat\.markdown\.fence/)
  assert.match(client, /\/vendor\/marked\.min\.js/)
  assert.equal(/vibe-learning\/data|VIBE_LEARNING|vibe-learning-plugin/.test(client), false)
})

test('client views: all 13 learn-view kinds share workspace renderers and step logic', () => {
  const source = fs.readFileSync(path.join(ROOT, 'src', 'workspace.js'), 'utf8')
  const sandbox = { window: {}, console }
  vm.createContext(sandbox)
  vm.runInContext(`${source}\n;globalThis.__views = { LEARN_VIEW_KINDS, createLearnFigureRenderer, applyLearnStep }`, sandbox)
  const { LEARN_VIEW_KINDS, createLearnFigureRenderer, applyLearnStep } = sandbox.__views
  const expectedKinds = ['draw', 'steps', 'tree', 'web', 'flow', 'compare', 'cause', 'analogy', 'layers', 'instance', 'timeline', 'scale', 'formula']
  assert.deepEqual(Object.keys(LEARN_VIEW_KINDS), expectedKinds)

  const renderer = createLearnFigureRenderer({
    md: (s) => `<p>${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`,
    fallbackSvg: (s) => s.replace('<script>', '').replace('</script>', ''),
  })
  const samples = {
    draw: { kind: 'draw', title: 'D', svg: '<svg viewBox="0 0 600 200"><text>x</text></svg>' },
    steps: { kind: 'steps', title: 'S', steps: [{ say: '一' }, { say: '二' }], svg: '<svg viewBox="0 0 600 200"><g data-say="1">一</g></svg>' },
    tree: { kind: 'tree', root: { name: '根', children: [{ name: '叶' }] } },
    web: { kind: 'web', center: { name: '中' }, links: [{ name: '边', rel: 'needs' }] },
    flow: { kind: 'flow', steps: [{ title: '第一步', body: '做' }] },
    compare: { kind: 'compare', items: [{ name: 'A' }, { name: 'B' }], rows: [{ aspect: 'x', values: ['<b>1</b>', '2'] }], bottom: '结论' },
    cause: { kind: 'cause', chain: [{ text: '因' }, { text: '果' }], flip: '反过来' },
    analogy: { kind: 'analogy', source: '生活', pairs: [{ real: '进程', like: '厨房' }], breaks: '不像处' },
    layers: { kind: 'layers', layers: [{ name: '上层' }, { name: '下层' }], label: '分层' },
    instance: { kind: 'instance', rows: [{ label: '端口', value: '3000' }] },
    timeline: { kind: 'timeline', events: [{ when: '昨天', what: '发生了', note: '记' }] },
    scale: { kind: 'scale', items: [{ name: '小', value: 1 }, { name: '大', value: 10 }], unit: '倍' },
    formula: { kind: 'formula', tex: 'E=mc^2', parts: [{ sym: 'E', means: '能量' }], read: '读法' },
  }
  for (const kind of expectedKinds) {
    const html = renderer.viewInnerHTML(samples[kind], false)
    assert.ok(html && html.length > 10, `${kind} should render non-empty HTML`)
    assert.equal(html.includes('<b>1</b>'), false, `${kind} must escape raw HTML values`)
  }
  assert.match(renderer.viewInnerHTML(samples.compare), /cv-grid/)
  assert.match(renderer.viewInnerHTML(samples.compare), /结论/)
  assert.match(renderer.viewInnerHTML(samples.instance), /in-rows/)
  assert.match(renderer.viewInnerHTML(samples.steps), /st layer says/)
  assert.match(renderer.viewInnerHTML(samples.draw), /viewBox="0 0 600 200"/)

  // Step class toggling matches layered whiteboard semantics.
  const makeEl = (attrs) => {
    const classes = new Set()
    return {
      attrs, disabled: false,
      classList: { toggle(name, on) { if (on) classes.add(name); else classes.delete(name) }, has(name) { return classes.has(name) } },
      getAttribute(k) { return this.attrs[k] ?? null },
    }
  }
  const dots = [makeEl({}), makeEl({})]
  dots[0].classList.toggle('on', true)
  const say1 = makeEl({ 'data-say': '1' })
  const say2 = makeEl({ 'data-say': '2' })
  const band = makeEl({ 'data-step': '2-3' })
  const prev = makeEl({ 'data-stmove': '-1' })
  const next = makeEl({ 'data-stmove': '1' })
  const st = {
    attrs: {}, classList: { contains: (c) => c === 'says' },
    querySelectorAll(sel) {
      if (sel === '.st-frame') return []
      if (sel === '.st-dot') return dots
      if (sel === '.st-pic [data-step]') return [band]
      if (sel === '.st-pic [data-say]') return [say1, say2]
      return []
    },
    querySelector(sel) { return sel === '[data-stmove="-1"]' ? prev : (sel === '[data-stmove="1"]' ? next : null) },
  }
  assert.equal(applyLearnStep(st, 0), 0)
  assert.equal(say1.classList.has('st-off'), false)
  assert.equal(say2.classList.has('st-off'), true)
  assert.equal(band.classList.has('st-off'), true)
  assert.equal(prev.disabled, true)
  assert.equal(applyLearnStep(st, 2), 1)
  assert.equal(say1.classList.has('st-said'), true)
  assert.equal(say2.classList.has('st-off'), false)
  assert.equal(band.classList.has('st-off'), false)
  assert.equal(next.disabled, true)

  const client = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
  assert.equal(client.includes("view.kind !== 'draw' && view.kind !== 'steps'"), false)
  assert.match(client, /hasOwnProperty\.call\(LEARN_VIEW_KINDS, view\.kind\)/)
  assert.match(client, /vl-workspace vl-inline/)
  const css = fs.readFileSync(path.join(ROOT, 'src', 'workspace.css'), 'utf8')
  assert.match(css, /\.vl-workspace \.page-jump \{[^}]*height: 32px;[^}]*appearance: auto;/)
})
