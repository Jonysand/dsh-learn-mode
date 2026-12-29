// Build script: embed the scoped workspace CSS and imperative native workspace
// code into the single DSH client module. No bundler/CDN is required at runtime.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const shell = fs.readFileSync(path.join(dir, 'src', 'client-shell.js'), 'utf8')
const workspace = fs.readFileSync(path.join(dir, 'src', 'workspace.js'), 'utf8')
const css = fs.readFileSync(path.join(dir, 'src', 'workspace.css'), 'utf8')
if (!shell.includes('/*__WORKSPACE_JS__*/') || !shell.includes('/*__WORKSPACE_CSS__*/')) {
  throw new Error('client shell workspace placeholders are missing')
}
const output = shell
  .replace('/*__WORKSPACE_CSS__*/', JSON.stringify(css))
  .replace('/*__WORKSPACE_JS__*/', workspace)
fs.writeFileSync(path.join(dir, 'client.js'), output, 'utf8')
console.log('client.js built:', output.length, 'bytes')
