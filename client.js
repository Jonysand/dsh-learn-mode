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
    const ASK_EVENT = 'dsh-learn-mode:ask'
    const WORKSPACE_CSS = "\n\n.vl-workspace {\n  color-scheme: light dark;\n  --paper: #F2F4F7;\n  --sheet: #FFFFFF;\n  --ink: #16202B;\n  --ink-2: #465363;\n  --ink-3: #7A8491;\n  --rule: #DCE1E7;\n  --accent: #2E44C6;\n  --accent-ink: #FFFFFF;\n  --accent-soft: #E8EBFB;\n  --marker: #FFE07A;\n  --marker-ink: #352A00;\n  --sel: rgba(46, 68, 198, .18);\n  --ok: #1C7A51;\n  --ok-soft: #DDF1E6;\n  --code-bg: #EDF0F4;\n  --r-contains: #2E44C6;\n  --r-isa: #6B4FBB;\n  --r-needs: #0F7B8A;\n  --r-causes: #B4590A;\n  --r-contrast: #B3261E;\n  --r-extends: #1C7A51;\n  --r-example: #7A8491;\n  --shadow: 0 1px 2px rgba(22, 32, 43, .05), 0 8px 28px rgba(22, 32, 43, .07);\n  --f-display: \"Noto Serif SC\", \"Songti SC\", \"STSong\", serif;\n  --f-body: -apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans SC\", sans-serif;\n  --f-mono: \"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace;\n  --r: 10px;\n\n  --z: clamp(1, 100vw / 1440px, 1.3);\n}\n\n@media (prefers-color-scheme: dark) {\n\n  .vl-workspace {\n    --paper: #0F141A; --sheet: #161C24; --ink: #E3E8EE; --ink-2: #A8B2BE; --ink-3: #737E8A; --rule: #27303B;\n    --accent: #8D9CFF; --accent-ink: #0F141A; --accent-soft: #222A4D;\n    --marker: #D8B43F; --marker-ink: #171200; --sel: rgba(141, 156, 255, .32);\n    --ok: #5BC693; --ok-soft: #163126;\n    --code-bg: #1C242E;\n    --r-contains: #8D9CFF; --r-isa: #B9A4F5; --r-needs: #5CC3D1; --r-causes: #F0A35E; --r-contrast: #F2867C; --r-extends: #5BC693; --r-example: #9AA4B0;\n    --shadow: 0 1px 2px rgba(0, 0, 0, .3), 0 8px 28px rgba(0, 0, 0, .35);\n  }\n\n\n}\n\n\n.vl-workspace [data-tag=\"red\"] { --tc: #FEEBEC; --te: #E5484D; }\n\n.vl-workspace [data-tag=\"pink\"] { --tc: #FCE5F3; --te: #D6409F; }\n\n.vl-workspace [data-tag=\"coral\"] { --tc: #FEEBE7; --te: #E54D2E; }\n\n.vl-workspace [data-tag=\"orange\"] { --tc: #FFEFD6; --te: #F76B15; }\n\n.vl-workspace [data-tag=\"brown\"] { --tc: #F6EEE7; --te: #AD7F58; }\n\n.vl-workspace [data-tag=\"sand\"] { --tc: #F4F1E6; --te: #A18F5C; }\n\n.vl-workspace [data-tag=\"lime\"] { --tc: #EEF7E3; --te: #6DB33F; }\n\n.vl-workspace [data-tag=\"green\"] { --tc: #E9F6E9; --te: #46A758; }\n\n.vl-workspace [data-tag=\"mint\"] { --tc: #E6F7ED; --te: #29A383; }\n\n.vl-workspace [data-tag=\"teal\"] { --tc: #E0F8F3; --te: #12A594; }\n\n.vl-workspace [data-tag=\"cyan\"] { --tc: #DEF7F9; --te: #00A2C7; }\n\n.vl-workspace [data-tag=\"sky\"] { --tc: #E6F4FE; --te: #0090FF; }\n\n.vl-workspace [data-tag=\"indigo\"] { --tc: #EDF2FE; --te: #3E63DD; }\n\n.vl-workspace [data-tag=\"violet\"] { --tc: #F4F0FE; --te: #6E56CF; }\n\n.vl-workspace [data-tag=\"purple\"] { --tc: #F7EDFE; --te: #8E4EC6; }\n\n.vl-workspace [data-tag=\"magenta\"] { --tc: #FBECFC; --te: #AB4ABA; }\n\n.vl-workspace [data-tag=\"gray\"] { --tc: #F0F0F3; --te: #8B8D98; }\n\n.vl-workspace [data-tag=\"slate\"] { --tc: #E8EEF3; --te: #5E7184; }\n\n@media (prefers-color-scheme: dark) {\n .vl-workspace [data-tag] { --tc: color-mix(in srgb, var(--te) 18%, var(--sheet)); }\n\n}\n\n\n\n.vl-workspace *, .vl-workspace *::before, .vl-workspace *::after { box-sizing: border-box; }\n\n.vl-workspace [hidden] { display: none !important; }\n\n.vl-workspace { height: 100%; margin: 0; overflow: hidden; background: var(--paper); color: var(--ink); font: 15px/1.7 var(--f-body); -webkit-font-smoothing: antialiased; }\n\n.vl-workspace ::selection { background: var(--sel); }\n\n.vl-workspace button, .vl-workspace textarea, .vl-workspace input { font: inherit; color: inherit; }\n\n.vl-workspace a { color: var(--accent); }\n\n.vl-workspace :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 4px; }\n\n.vl-workspace .sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; }\n\n.vl-workspace .hint { font-size: 12.5px; color: var(--ink-3); margin: 0; line-height: 1.6; }\n\n.vl-workspace .btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--rule); background: var(--sheet); color: var(--ink); padding: 6px 13px; border-radius: 8px; font-size: 13.5px; line-height: 1.35; cursor: pointer; }\n\n.vl-workspace .btn:hover { border-color: var(--ink-3); }\n\n.vl-workspace .btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }\n\n.vl-workspace .btn.sm { padding: 4px 10px; font-size: 12.5px; }\n\n.vl-workspace .btn:disabled { opacity: .5; cursor: default; }\n\n.vl-workspace .md p { margin: 0 0 .6em; }\n\n.vl-workspace .md > :last-child { margin-bottom: 0; }\n\n.vl-workspace .md ul, .vl-workspace .md ol { margin: 0 0 .6em; padding-left: 1.3em; }\n\n.vl-workspace .md code { font-family: var(--f-mono); font-size: .86em; background: var(--code-bg); padding: .1em .35em; border-radius: 4px; }\n\n.vl-workspace .md :not(pre) > code { overflow-wrap: anywhere; }\n\n.vl-workspace .md pre { background: var(--code-bg); padding: 10px 12px; border-radius: 8px; overflow-x: auto; font: 14px/1.6 var(--f-mono); }\n\n.vl-workspace .md pre code { background: none; padding: 0; font-size: inherit; }\n\n.vl-workspace .md strong { font-weight: 650; }\n\n.vl-workspace .md h1, .vl-workspace .md h2, .vl-workspace .md h3, .vl-workspace .md h4 { font-size: 1.05em; margin: .9em 0 .3em; }\n\n.vl-workspace .md table { border-collapse: collapse; display: block; overflow-x: auto; }\n\n.vl-workspace .md td, .vl-workspace .md th { border: 1px solid var(--rule); padding: 4px 8px; }\n\n\n\n.vl-workspace .app { height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr); }\n\n.vl-workspace .btn.home { display: grid; place-items: center; width: 34px; height: 32px; padding: 0; text-decoration: none; color: var(--ink-2); }\n\n.vl-workspace .btn.home:hover { color: var(--ink); }\n\n.vl-workspace .top { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; padding: 10px max(16px, env(safe-area-inset-right, 0px)) 10px max(16px, env(safe-area-inset-left, 0px)); border-bottom: 1px solid var(--rule); background: var(--sheet); }\n\n.vl-workspace .crumbs { flex: 1; min-width: 0; display: flex; align-items: center; overflow: hidden; white-space: nowrap; }\n\n.vl-workspace .crumb { border: 0; background: none; padding: 2px 6px; border-radius: 6px; cursor: pointer; font: 700 18px/1.3 var(--f-display); color: var(--ink); min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n\n.vl-workspace .crumb:hover { background: var(--code-bg); }\n\n.vl-workspace .crumbs .tedit { flex: none; border: 0; background: none; padding: 3px 6px; border-radius: 6px; font-size: 12.5px; line-height: 1.3; color: var(--ink-3); cursor: pointer; white-space: nowrap; }\n\n.vl-workspace .crumbs .tedit:hover { color: var(--accent); background: var(--code-bg); }\n\n.vl-workspace .modal-box:has(#rename-form) { width: min(440px, 100%); }\n\n.vl-workspace .rename-input { width: 100%; box-sizing: border-box; border: 1px solid var(--rule); border-radius: 8px; background: var(--paper); color: var(--ink); padding: 9px 12px; font: inherit; font-size: 15px; }\n\n.vl-workspace .rename-input:focus { outline: none; border-color: var(--accent); }\n\n.vl-workspace .rename-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }\n\n.vl-workspace .crumb-up { flex: none; padding: 2px 6px; border-radius: 6px; color: var(--ink-2); font-size: 15px; text-decoration: none; }\n\n.vl-workspace .crumb-up:hover { background: var(--code-bg); color: var(--ink); }\n\n.vl-workspace .crumb-sep { flex: none; color: var(--ink-3); margin: 0 2px; }\n\n.vl-workspace .view { position: relative; min-height: 0; display: flex; flex-direction: column; }\n\n.vl-workspace .scroll { position: relative; flex: 1; min-height: 0; overflow: auto; }\n\n\n.vl-workspace .grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 780px) minmax(280px, 1fr); column-gap: 24px; align-items: start; padding: 0 20px; zoom: var(--z); }\n\n\n@media (min-width: 900px) {\n .vl-workspace .view:not(:has(.rail .card)) .grid { grid-template-columns: minmax(0, 1fr) minmax(0, 780px) minmax(0, 1fr); }\n\n}\n\n.vl-workspace .grid > .main, .vl-workspace .grid > .composer-in { grid-column: 2; }\n\n.vl-workspace .grid > .rail { grid-column: 3; }\n\n.vl-workspace #stream { padding-top: 28px; padding-bottom: 40px; }\n\n.vl-workspace .main { container-type: inline-size; min-width: 0; grid-row: 1; }\n\n.vl-workspace .rail { position: relative; min-width: 0; grid-row: 1; }\n\n\n.vl-workspace .grid > .toc { grid-column: 1; grid-row: 1; justify-self: start; width: min(100%, 272px); position: sticky; top: 24px; max-height: calc((100vh - 210px) / var(--z)); overflow-y: auto; scrollbar-width: none; font-size: 13px; line-height: 1.5; }\n\n.vl-workspace .grid > .toc::-webkit-scrollbar { display: none; }\n\n.vl-workspace .toc-title { margin: 0 0 6px 8px; font-size: 12px; color: var(--ink-3); }\n\n.vl-workspace .toc ul { list-style: none; margin: 0; padding: 0; }\n\n.vl-workspace .toc ul ul { margin-left: 14px; padding-left: 6px; border-left: 1px solid var(--rule); }\n\n.vl-workspace .toc-i { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: none; text-align: left; font: inherit; color: var(--ink-2); padding: 4px 8px; border-radius: 6px; cursor: pointer; }\n\n.vl-workspace .toc-i span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n\n.vl-workspace .toc-i:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); color: var(--ink); }\n\n.vl-workspace .toc-i.toc-root { font-weight: 600; color: var(--ink); }\n\n.vl-workspace .toc-i.on-path { color: var(--ink); }\n\n.vl-workspace .toc-i.now { color: var(--accent); background: var(--accent-soft); font-weight: 600; }\n\n.vl-workspace .toc-i[data-tag]::after { content: ''; flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--te); }\n\n.vl-workspace .trail { font-size: 13px; line-height: 1.55; }\n\n.vl-workspace .trail-h { margin: 0 0 8px; color: var(--ink-3); font-size: 12px; }\n\n.vl-workspace .trail ol { list-style: none; margin: 0; padding: 0; }\n\n.vl-workspace .trail li { position: relative; padding: 0 0 12px 18px; }\n\n.vl-workspace .trail li::before { content: ''; position: absolute; left: 3px; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: var(--ink-3); }\n\n.vl-workspace .trail li::after { content: ''; position: absolute; left: 6px; top: 17px; bottom: 0; width: 1px; background: var(--rule); }\n\n.vl-workspace .trail li:last-child { padding-bottom: 0; }\n\n.vl-workspace .trail li:last-child::after { display: none; }\n\n.vl-workspace .trail li.now::before { background: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }\n\n.vl-workspace .trail li[data-tag]::before { background: var(--te); }\n\n.vl-workspace .trail-i { display: block; border: 0; background: none; padding: 0; text-align: left; font: inherit; color: var(--ink-2); cursor: pointer; }\n\n.vl-workspace .trail-i span { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow-wrap: anywhere; }\n\n.vl-workspace button.trail-i:hover { color: var(--accent); }\n\n.vl-workspace .trail li:first-child .trail-i { color: var(--ink); font-weight: 600; }\n\n.vl-workspace .trail li.now .trail-i { color: var(--ink); font-weight: 600; cursor: default; }\n\n.vl-workspace .trail.inline { margin: 0 0 22px; }\n\n.vl-workspace .trail.inline li { padding-bottom: 4px; }\n\n.vl-workspace .trail.inline li::after { top: 16px; }\n\n.vl-workspace .trail.inline .trail-i span { -webkit-line-clamp: 1; }\n\n@media (min-width: 1440px) {\n .vl-workspace .main > .trail.inline { display: none; }\n\n}\n\n@media (max-width: 1439px) {\n .vl-workspace .grid > .toc { display: none; }\n\n}\n\n@media (max-width: 899px) {\n\n  .vl-workspace .grid { grid-template-columns: minmax(0, 780px); justify-content: center; }\n\n  .vl-workspace .grid > .main, .vl-workspace .grid > .composer-in, .vl-workspace .grid > .rail { grid-column: 1; grid-row: auto; }\n\n  .vl-workspace .rail { position: static; display: flex; flex-direction: column; gap: 10px; }\n\n  .vl-workspace .rail .card { position: static; width: auto; }\n\n\n}\n\n\n\n.vl-workspace .empty { padding: calc(8vh / var(--z)) 0 0; }\n\n.vl-workspace .empty h1 { font: 700 28px/1.3 var(--f-display); margin: 0 0 6px; }\n\n.vl-workspace .lead { font-size: 16px; color: var(--ink-2); margin: 0 0 22px; }\n\n.vl-workspace .starters { display: flex; flex-direction: column; gap: 8px; }\n\n.vl-workspace .fq { text-align: left; border: 1px solid var(--rule); background: var(--sheet); border-radius: 8px; padding: 9px 13px; font-size: 14.5px; cursor: pointer; color: var(--ink); line-height: 1.5; }\n\n.vl-workspace .fq:hover { border-color: var(--accent); color: var(--accent); }\n\n.vl-workspace .qa { margin: 0 0 36px; scroll-margin-top: 16px; }\n\n.vl-workspace .q { font: 600 20px/1.45 var(--f-display); margin: 0 0 12px; white-space: pre-wrap; overflow-wrap: anywhere; }\n\n.vl-workspace .a { background: var(--sheet); border: 1px solid var(--rule); border-radius: var(--r); box-shadow: var(--shadow); padding: 20px 22px; display: flex; flex-direction: column; gap: 18px; }\n\n.vl-workspace .a > .a-text:first-child { font-size: 16.5px; }\n\n.vl-workspace .status { font-size: 13px; color: var(--ink-3); display: flex; align-items: center; gap: 8px; }\n\n.vl-workspace .status::before { content: \"\"; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); animation: vl-pulse 1.2s ease-in-out infinite; }\n\n@keyframes vl-pulse { 50% { opacity: .25; } }\n\n.vl-workspace .a-text.typing > :last-child::after { content: \"\"; display: inline-block; width: .45em; height: 1.05em; margin-left: 3px; vertical-align: -.15em; border-radius: 2px; background: var(--accent); animation: vl-pulse 1s ease-in-out infinite; }\n\n.vl-workspace .saved { align-self: flex-start; border: 1px solid var(--ok); background: var(--ok-soft); color: var(--ok); border-radius: 8px; padding: 6px 12px; font-size: 13.5px; cursor: pointer; text-align: left; }\n\n.vl-workspace .composer { border-top: 1px solid var(--rule); background: var(--sheet); }\n\n.vl-workspace .composer .grid { padding-top: 10px; padding-bottom: 12px; }\n\n\n.vl-workspace .ask-row { display: flex; gap: 8px; align-items: flex-end; border: 1px solid var(--rule); border-radius: 16px; background: var(--paper); padding: 6px 6px 6px 14px; transition: border-color .15s, box-shadow .15s; }\n\n.vl-workspace .ask-row:focus-within { border-color: color-mix(in srgb, var(--accent) 55%, var(--rule)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent); background: var(--sheet); }\n\n.vl-workspace #ask-input { flex: 1; min-width: 0; resize: none; border: 0; background: none; padding: 6px 0; line-height: 1.55; font-size: 15px; max-height: 160px; }\n\n.vl-workspace #ask-input:focus { outline: none; }\n\n.vl-workspace .send { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 50%; padding: 0; background: var(--accent); color: var(--accent-ink); cursor: pointer; transition: background .15s, transform .1s; }\n\n.vl-workspace .send:hover { background: color-mix(in srgb, var(--accent) 85%, var(--ink)); }\n\n.vl-workspace .send:active { transform: scale(.94); }\n\n.vl-workspace #ask-input:placeholder-shown ~ #btn-send, .vl-workspace .send:disabled { background: color-mix(in srgb, var(--ink-3) 28%, var(--paper)); color: var(--sheet); cursor: default; transform: none; }\n\n.vl-workspace .send.stop { background: var(--ink); color: var(--sheet); }\n\n.vl-workspace #ask-status { margin-top: 6px; }\n\n\n\n.vl-workspace mark.hl { background: var(--marker); color: var(--marker-ink); border-radius: 2px; cursor: pointer; }\n\n.vl-workspace tspan.hl { fill: var(--r-causes); font-weight: 700; cursor: pointer; }\n\n.vl-workspace tspan.cm { text-decoration: underline; cursor: pointer; }\n\n.vl-workspace tspan.cm.on { fill: var(--accent); }\n\n.vl-workspace .selbar { position: fixed; z-index: 50; display: flex; gap: 2px; padding: 4px; background: var(--ink); border-radius: 10px; box-shadow: var(--shadow); }\n\n.vl-workspace .selbar button { border: 0; background: transparent; color: var(--paper); font-size: 13.5px; padding: 6px 12px; border-radius: 7px; cursor: pointer; white-space: nowrap; }\n\n.vl-workspace .selbar button:hover { background: color-mix(in srgb, var(--paper) 16%, transparent); }\n\n.vl-workspace .linkish { border: 0; background: none; padding: 0; color: var(--accent); cursor: pointer; font-size: 12.5px; }\n\n.vl-workspace .linkish:hover { text-decoration: underline; text-underline-offset: 2px; }\n\n\n\n.vl-workspace .cm { border-bottom: 2px solid color-mix(in srgb, var(--accent) 50%, transparent); background: color-mix(in srgb, var(--accent) 6%, transparent); cursor: pointer; }\n\n.vl-workspace .cm.on { border-bottom-color: var(--accent); background: color-mix(in srgb, var(--accent) 18%, transparent); }\n\n.vl-workspace .card { position: absolute; left: 0; width: min(100%, 340px); container-type: inline-size; background: var(--sheet); border: 1px solid var(--rule); border-radius: 10px; padding: 10px 12px; font-size: 13.5px; line-height: 1.6; transition: top .18s ease, box-shadow .18s; cursor: pointer; }\n\n.vl-workspace .card:hover { border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); }\n\n.vl-workspace .card.on { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent), var(--shadow); z-index: 2; }\n\n.vl-workspace .card-quote { border-left: 3px solid var(--marker); padding-left: 8px; color: var(--ink-3); font-size: 12.5px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n\n.vl-workspace .card-body { max-height: 240px; overflow: hidden; overflow: clip; }\n\n.vl-workspace .card-body.clip { -webkit-mask-image: linear-gradient(#000 70%, transparent); mask-image: linear-gradient(#000 70%, transparent); }\n\n.vl-workspace .card.on .card-body { max-height: none; -webkit-mask-image: none; mask-image: none; }\n\n.vl-workspace .cq { font-weight: 650; margin: 8px 0 4px; overflow-wrap: anywhere; }\n\n.vl-workspace .ca { display: flex; flex-direction: column; gap: 10px; overflow-wrap: anywhere; }\n\n.vl-workspace .ca .vt { font-size: 13px; }\n\n.vl-workspace .card-foot { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }\n\n.vl-workspace .card-input { resize: none; border: 1px solid var(--rule); border-radius: 8px; background: var(--paper); padding: 6px 9px; font-size: 13.5px; line-height: 1.5; max-height: 120px; }\n\n.vl-workspace .card-input:focus { outline: none; border-color: var(--accent); }\n\n.vl-workspace .card:not(.on) .card-input { display: none; }\n\n.vl-workspace .card-btns { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-3); }\n\n.vl-workspace .card-acts { display: inline-flex; align-items: center; gap: 14px; }\n\n.vl-workspace .card-btns > *, .vl-workspace .card-acts > * { white-space: nowrap; flex-shrink: 0; }\n\n\n.vl-workspace .cdel { border: 0; background: none; padding: 0; cursor: pointer; color: var(--ink-3); font-size: 12px; }\n\n.vl-workspace .cdel:hover, .vl-workspace .cdel.arm { color: var(--r-contrast); }\n\n.vl-workspace .cdel.arm { font-weight: 600; }\n\n.vl-workspace .card .cdel { visibility: hidden; }\n\n.vl-workspace .card:hover .cdel, .vl-workspace .card.on .cdel, .vl-workspace .card .cdel.arm, .vl-workspace .card .cdel:focus-visible { visibility: visible; }\n\n.vl-workspace .thread-head { margin: 0 0 28px; }\n\n.vl-workspace .q-quote { border-left: 3px solid var(--marker); padding: 2px 0 2px 12px; color: var(--ink); font-size: 15px; line-height: 1.7; white-space: pre-wrap; overflow-wrap: anywhere; margin: 0 0 6px; }\n\n\n\n.vl-workspace .a { position: relative; }\n\n.vl-workspace .ico { display: grid; place-items: center; width: 26px; height: 26px; padding: 0; border: 1px solid var(--rule); border-radius: 50%; background: var(--sheet); color: var(--ink-3); cursor: pointer; transition: opacity .12s, color .12s, border-color .12s; }\n\n.vl-workspace .ico svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }\n\n.vl-workspace .ico:hover { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); }\n\n.vl-workspace .ico.on { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); background: var(--accent-soft); }\n\n.vl-workspace [data-tip]:hover::after, .vl-workspace [data-tip]:focus-visible::after { content: attr(data-tip); position: absolute; top: calc(100% + 6px); right: 0; z-index: 6; white-space: nowrap; padding: 3px 8px; border-radius: 6px; background: var(--ink); color: var(--paper); font: 12px/1.5 var(--f-body); pointer-events: none; }\n\n.vl-workspace .rt { position: absolute; top: -12px; right: -12px; z-index: 3; opacity: 0; }\n\n.vl-workspace .qa:hover .rt, .vl-workspace .rt:focus-visible, .vl-workspace .rt.on { opacity: 1; }\n\n.vl-workspace .delq { position: absolute; top: -12px; right: 20px; z-index: 3; opacity: 0; }\n\n.vl-workspace .qa:hover .delq, .vl-workspace .delq:focus-visible, .vl-workspace .delq.arm { opacity: 1; }\n\n.vl-workspace .delq.arm { color: var(--r-contrast); border-color: var(--r-contrast); }\n\n.vl-workspace .keep { position: absolute; top: -2px; right: 0; z-index: 3; opacity: 0; }\n\n.vl-workspace .view-fig.keepable { position: relative; }\n\n.vl-workspace .view-fig.keepable > .vt { padding-right: 36px; }\n\n.vl-workspace .view-fig.keepable:hover .keep, .vl-workspace .keep:focus-visible, .vl-workspace .keep.on { opacity: 1; }\n\n.vl-workspace .keep.on svg { fill: var(--accent); }\n\n.vl-workspace .keep.on svg .k-plus { stroke: var(--accent-ink); }\n\n@media (hover: none) {\n .vl-workspace .rt, .vl-workspace .keep, .vl-workspace .delq { opacity: 1; }\n\n}\n\n.vl-workspace .rt-head { margin: 0 0 28px; }\n\n.vl-workspace .rt-title { display: flex; align-items: center; gap: 8px; margin: 0 0 4px; font: 700 22px/1.35 var(--f-display); overflow-wrap: anywhere; }\n\n.vl-workspace .rt-title svg { flex: none; width: 20px; height: 20px; fill: none; stroke: var(--accent); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }\n\n.vl-workspace .thread-head.rt-head[data-tag] .rt-title svg { stroke: var(--te); }\n\n.vl-workspace .rt-list h1 { font: 700 26px/1.3 var(--f-display); margin: 0 0 18px; }\n\n.vl-workspace .rt-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }\n\n.vl-workspace .rt-card { display: flex; flex-direction: column; gap: 6px; min-height: 112px; padding: 13px 15px; border: 1px solid var(--rule); border-radius: 12px; background: var(--sheet); text-align: left; font: inherit; color: inherit; cursor: pointer; transition: border-color .15s, box-shadow .15s; }\n\n.vl-workspace .rt-card:hover { border-color: color-mix(in srgb, var(--accent) 40%, var(--rule)); box-shadow: var(--shadow); }\n\n.vl-workspace .rt-card[data-tag] { background: var(--tc); border-color: color-mix(in srgb, var(--te) 25%, var(--rule)); }\n\n.vl-workspace .rt-card b { font-weight: 600; font-size: 15px; line-height: 1.45; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }\n\n.vl-workspace .rt-card p { margin: 0; flex: 1; color: var(--ink-2); font-size: 13.5px; line-height: 1.55; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }\n\n.vl-workspace .rt-card span { color: var(--ink-3); font-size: 12.5px; }\n\n.vl-workspace .toc > ul > li.toc-group { margin-top: 14px; }\n\n.vl-workspace .btn.on { color: var(--accent); border-color: color-mix(in srgb, var(--accent) 45%, var(--rule)); }\n\n.vl-workspace .vl-flash { animation: vl-flash 1.8s ease-out; }\n\n@keyframes vl-flash { 0%, 40% { box-shadow: 0 0 0 3px var(--marker); } 100% { box-shadow: 0 0 0 3px transparent; } }\n\n\n\n.vl-workspace .mapview { position: absolute; inset: 0; z-index: 40; background: var(--paper); display: flex; flex-direction: column; }\n\n.vl-workspace .map-head { display: flex; align-items: center; gap: 12px; padding: 10px 20px; border-bottom: 1px solid var(--rule); background: var(--sheet); }\n\n.vl-workspace .map-head b { flex: 1; }\n\n.vl-workspace .map-scroll { flex: 1; min-height: 0; overflow: auto; padding: 28px 32px 40px; }\n\n.vl-workspace .map-scroll.panning, .vl-workspace .map-scroll.panning * { cursor: grabbing; user-select: none; }\n\n.vl-workspace .mm { position: relative; }\n\n.vl-workspace .mm svg { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }\n\n.vl-workspace .mm path { fill: none; stroke: color-mix(in srgb, var(--ink-3) 60%, var(--paper)); stroke-width: 1.4; }\n\n\n.vl-workspace .mblock { position: absolute; display: flex; flex-direction: column; background: var(--sheet); border: 1.5px solid var(--rule); border-radius: 10px; overflow: hidden; }\n\n.vl-workspace .mblock.cur { box-shadow: 0 0 0 2px var(--accent); }\n\n.vl-workspace .mblock[data-tag] { background: var(--tc); border-color: color-mix(in srgb, var(--te) 30%, var(--rule)); }\n\n.vl-workspace .mb-h, .vl-workspace .mb-q { flex: none; display: flex; align-items: center; width: 100%; border: 0; background: none; text-align: left; font: inherit; cursor: pointer; color: var(--ink); }\n\n.vl-workspace .mb-h span, .vl-workspace .mb-q span { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: anywhere; }\n\n.vl-workspace .mb-h { position: relative; padding: 4px 30px 4px 14px; font-size: 12px; line-height: 1.4; color: var(--ink-2); border-bottom: 1px solid var(--rule); }\n\n.vl-workspace .mb-h::before { content: ''; position: absolute; left: 6px; top: 8px; bottom: 8px; width: 3px; border-radius: 2px; background: var(--marker); }\n\n.vl-workspace .mblock[data-tag] .mb-h::before { background: var(--te); }\n\n.vl-workspace .mb-root .mb-h { padding-left: 12px; font: 700 14px/1.3 var(--f-display); color: var(--ink); }\n\n.vl-workspace .mb-root .mb-h::before { display: none; }\n\n.vl-workspace .mb-q { padding: 4px 12px; font-size: 13px; line-height: 1.4; }\n\n.vl-workspace .mb-q + .mb-q { border-top: 1px solid color-mix(in srgb, var(--rule) 70%, transparent); }\n\n.vl-workspace .mb-h:hover, .vl-workspace .mb-q:hover { background: color-mix(in srgb, var(--accent) 9%, transparent); }\n\n.vl-workspace .mn { position: absolute; display: flex; align-items: center; text-align: left; border: 1.5px solid var(--rule); background: var(--sheet); border-radius: 9px; padding: 4px 10px; font-size: 13px; line-height: 1.4; cursor: pointer; color: var(--ink); }\n\n.vl-workspace .mn span { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }\n\n.vl-workspace .mn:hover { border-color: var(--accent); }\n\n.vl-workspace .mmark { border: 0; border-radius: 3px; background: var(--marker); color: var(--marker-ink); font-size: 12.5px; }\n\n.vl-workspace .mm path.pm { stroke-dasharray: 3 3; }\n\n.vl-workspace .mcpick { position: absolute; width: 18px; height: 18px; border-radius: 50%; border: 1px solid var(--rule); background: var(--sheet); padding: 0; cursor: pointer; opacity: 0; transition: opacity .12s; display: grid; place-items: center; }\n\n.vl-workspace .mcpick::before { content: ''; width: 9px; height: 9px; border-radius: 50%; border: 1.5px dashed var(--ink-3); box-sizing: border-box; }\n\n.vl-workspace .mcpick[data-tag]::before { border: 1px solid var(--te); background: var(--tc); }\n\n.vl-workspace .mblock:hover + .mcpick, .vl-workspace .mcpick:hover, .vl-workspace .mcpick:focus-visible { opacity: 1; }\n\n.vl-workspace .cpick { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; cursor: pointer; color: var(--ink-3); font-size: 12px; }\n\n.vl-workspace .cpick::before { content: ''; width: 11px; height: 11px; border-radius: 50%; border: 1.5px dashed var(--ink-3); box-sizing: border-box; }\n\n.vl-workspace .cpick[data-tag]::before { border: 1px solid var(--te); background: var(--tc); }\n\n.vl-workspace .cpick:hover { color: var(--accent); }\n\n.vl-workspace .cpop { position: fixed; z-index: 70; display: grid; grid-template-columns: repeat(6, 24px); gap: 8px; padding: 10px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 10px; box-shadow: var(--shadow); }\n\n.vl-workspace .cpop .sw { width: 24px; height: 24px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--te) 45%, transparent); padding: 0; background: var(--tc); cursor: pointer; }\n\n.vl-workspace .cpop .sw:hover { border-color: var(--te); }\n\n.vl-workspace .cpop .sw.on { box-shadow: 0 0 0 2px var(--sheet), 0 0 0 4px var(--te); }\n\n.vl-workspace .cpop .sw-none { grid-column: 1 / -1; justify-self: start; border: 0; background: none; color: var(--ink-3); font-size: 12px; cursor: pointer; padding: 2px 0; }\n\n.vl-workspace .cpop .sw-none:hover { color: var(--accent); }\n\n.vl-workspace .card[data-tag] { background: var(--tc); border-color: color-mix(in srgb, var(--te) 25%, var(--rule)); }\n\n.vl-workspace .card[data-tag] .card-input { background: color-mix(in srgb, var(--sheet) 75%, transparent); }\n\n.vl-workspace .thread-head[data-tag] { background: var(--tc); border-radius: 12px; padding: 14px 16px 10px; }\n\n@media (min-width: 900px) {\n .vl-workspace .thread-head[data-tag] { margin-left: -16px; margin-right: -16px; }\n\n}\n\n.vl-workspace .thread-head[data-tag] .q-quote { border-left-color: var(--te); }\n\n.vl-workspace .cm[data-tag] { border-bottom-color: color-mix(in srgb, var(--te) 60%, transparent); }\n\n\n\n.vl-workspace .view-fig { margin: 0; display: flex; flex-direction: column; gap: 10px; min-width: 0; }\n\n.vl-workspace .vt { font-weight: 600; font-size: 14.5px; }\n\n.vl-workspace .v-bottom { margin: 0; font-size: 14px; color: var(--ink-2); }\n\n.vl-workspace small { display: block; font-size: 12.5px; color: var(--ink-3); line-height: 1.5; font-weight: 400; }\n\n\n\n.vl-workspace .dw svg { display: block; width: 100%; height: auto; margin: 0 auto; overflow: visible; fill: var(--ink); font-family: var(--f-body); font-size: 14px; }\n\n.vl-workspace .card .dw { cursor: zoom-in; }\n\n\n\n.vl-workspace .tv ul { list-style: none; margin: 0; padding: 0 0 0 26px; }\n\n.vl-workspace .tv > ul { padding-left: 0; }\n\n.vl-workspace .tv li { position: relative; padding: 5px 0 5px 18px; }\n\n.vl-workspace .tv > ul > li { padding-left: 0; }\n\n.vl-workspace .tv li::before { content: \"\"; position: absolute; left: 0; top: 0; bottom: 0; border-left: 1.5px solid var(--rule); }\n\n.vl-workspace .tv li::after { content: \"\"; position: absolute; left: 0; top: 24px; width: 16px; border-top: 1.5px solid var(--rule); }\n\n.vl-workspace .tv li:last-child::before { bottom: auto; height: 24px; }\n\n.vl-workspace .tv > ul > li::before, .vl-workspace .tv > ul > li::after { display: none; }\n\n.vl-workspace .tn { display: inline-flex; flex-direction: column; max-width: 100%; border: 1.5px solid var(--ink-3); border-radius: 8px; padding: 6px 11px; background: var(--sheet); line-height: 1.45; }\n\n.vl-workspace .tn b { font-weight: 600; }\n\n.vl-workspace .tn.mark { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); background: var(--accent-soft); }\n\n\n\n.vl-workspace .wv-graph { position: relative; height: 400px; }\n\n.vl-workspace .wv-graph svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n\n.vl-workspace .wv-graph line { stroke: var(--rule); stroke-width: 1.6; vector-effect: non-scaling-stroke; }\n\n.vl-workspace .wn { position: absolute; transform: translate(-50%, -50%); width: 148px; text-align: center; border: 1.5px solid var(--ink-3); border-radius: 10px; background: var(--sheet); padding: 6px 9px; line-height: 1.4; z-index: 1; }\n\n.vl-workspace .wn b { font-weight: 600; font-size: 14px; }\n\n.vl-workspace .wn small { font-size: 11.5px; }\n\n.vl-workspace .wn.wc { width: 168px; border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); background: var(--accent-soft); z-index: 2; }\n\n.vl-workspace .wl { position: absolute; transform: translate(-50%, -50%); font-size: 11.5px; line-height: 1; padding: 3px 7px; border-radius: 99px; background: var(--sheet); border: 1px solid currentColor; white-space: nowrap; z-index: 1; }\n\n.vl-workspace .wv-list { display: none; flex-direction: column; gap: 6px; font-size: 14px; }\n\n.vl-workspace .wv-list .wl { position: static; transform: none; display: inline-block; margin-right: 4px; }\n\n.vl-workspace .wv-c { font-weight: 650; font-size: 15px; }\n\n.vl-workspace .r-contains, .vl-workspace .r-partOf { color: var(--r-contains); stroke: var(--r-contains) !important; }\n\n.vl-workspace .r-isa, .vl-workspace .r-kind { color: var(--r-isa); stroke: var(--r-isa) !important; }\n\n.vl-workspace .r-needs, .vl-workspace .r-usedBy { color: var(--r-needs); stroke: var(--r-needs) !important; }\n\n.vl-workspace .r-causes, .vl-workspace .r-because { color: var(--r-causes); stroke: var(--r-causes) !important; }\n\n.vl-workspace .r-contrast { color: var(--r-contrast); stroke: var(--r-contrast) !important; stroke-dasharray: 4 3; }\n\n.vl-workspace .r-extends { color: var(--r-extends); stroke: var(--r-extends) !important; }\n\n.vl-workspace .r-example { color: var(--r-example); stroke: var(--r-example) !important; stroke-dasharray: 2 3; }\n\n@container (max-width: 600px) {\n\n  .vl-workspace .wv-graph { display: none; }\n\n  .vl-workspace .wv-list { display: flex; }\n\n\n}\n\n\n\n.vl-workspace .fl { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n\n.vl-workspace .fl li { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; position: relative; padding-bottom: 14px; }\n\n.vl-workspace .fl li:not(:last-child)::before { content: \"\"; position: absolute; left: 13px; top: 28px; bottom: 0; border-left: 1.5px solid var(--rule); }\n\n.vl-workspace .fn { width: 28px; height: 28px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font: 600 12.5px/28px var(--f-mono); text-align: center; }\n\n.vl-workspace .fl b { display: block; font-weight: 650; margin-top: 2px; }\n\n\n.vl-workspace .sq { display: grid; grid-template-columns: minmax(0, var(--lw, 1fr)) minmax(0, 1fr); column-gap: 20px; }\n\n.vl-workspace .sq-lanes { position: relative; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); }\n\n.vl-workspace .sq-head { text-align: center; padding-bottom: 4px; }\n\n.vl-workspace .sq-head span { display: inline-block; max-width: calc(100% - 4px); font-size: 12.5px; font-weight: 600; line-height: 1.35; padding: 3px 9px; border-radius: 99px; background: var(--accent-soft); color: var(--accent); overflow-wrap: anywhere; }\n\n.vl-workspace .sq-cell { min-height: 48px; }\n\n.vl-workspace .sq-life { position: absolute; top: 0; bottom: 0; border-left: 1.5px dashed var(--rule); }\n\n.vl-workspace .sq-arr { position: absolute; top: 24px; height: 0; border-top: 2px solid var(--accent); }\n\n.vl-workspace .sq-arr::after { content: \"\"; position: absolute; top: -6px; right: -1px; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 9px solid var(--accent); }\n\n.vl-workspace .sq-arr.rev::after { right: auto; left: -1px; border-left: 0; border-right: 9px solid var(--accent); }\n\n.vl-workspace .sq-num { position: absolute; top: 24px; transform: translate(-50%, -50%); width: 22px; height: 22px; border-radius: 50%; background: var(--sheet); border: 1.5px solid var(--accent); color: var(--accent); font: 600 11.5px/19px var(--f-mono); text-align: center; z-index: 1; }\n\n.vl-workspace .sq-num.at { background: var(--accent); color: var(--accent-ink); }\n\n.vl-workspace .sq-txt { border-top: 1px solid var(--rule); padding: 12px 0; font-size: 14px; line-height: 1.6; }\n\n.vl-workspace .sq-txt b { font-weight: 650; }\n\n.vl-workspace .sq-txt b i { font: 600 12px var(--f-mono); font-style: normal; color: var(--accent); margin-right: 6px; }\n\n.vl-workspace .sq-txt .md { color: var(--ink-2); font-size: 13.5px; margin-top: 2px; }\n\n\n@container (max-width: 560px) {\n\n  .vl-workspace .sq { grid-template-columns: minmax(0, 1fr); }\n\n  .vl-workspace .sq-gap { display: none; }\n\n  .vl-workspace .sq-cell { min-height: 42px; }\n\n  .vl-workspace .sq-arr, .vl-workspace .sq-num { top: 21px; }\n\n  .vl-workspace .sq-txt { order: 1; padding: 9px 0; }\n\n  .vl-workspace .sq-txt:nth-child(4) { margin-top: 10px; }\n\n\n}\n\n\n\n.vl-workspace .cv-grid { display: grid; border: 1px solid var(--rule); border-radius: var(--r); overflow: hidden; }\n\n.vl-workspace .cv-grid > div { padding: 9px 12px; border-top: 1px solid var(--rule); font-size: 14px; line-height: 1.55; min-width: 0; overflow-wrap: anywhere; }\n\n.vl-workspace .cv-grid > .cv-h { border-top: 0; background: var(--code-bg); font-weight: 650; }\n\n.vl-workspace .cv-a { color: var(--ink-3); font-size: 13px !important; }\n\n.vl-workspace .cv-cards { display: none; flex-direction: column; gap: 10px; }\n\n.vl-workspace .cv-card { border: 1px solid var(--rule); border-radius: var(--r); padding: 10px 12px; }\n\n.vl-workspace .cv-card > b { font-weight: 650; }\n\n.vl-workspace .cv-card dl { margin: 6px 0 0; display: grid; gap: 4px; font-size: 14px; }\n\n.vl-workspace .cv-card dt { font-size: 12px; color: var(--ink-3); }\n\n.vl-workspace .cv-card dd { margin: 0; }\n\n@container (max-width: 560px) {\n\n  .vl-workspace .cv-grid { display: none; }\n\n  .vl-workspace .cv-cards { display: flex; }\n\n\n}\n\n\n\n.vl-workspace .ca { display: flex; flex-direction: column; align-items: stretch; }\n\n.vl-workspace .ca-n { border: 1.5px solid var(--ink-3); border-radius: 8px; padding: 8px 12px; background: var(--sheet); }\n\n.vl-workspace .ca-arrow { align-self: center; font-size: 12px; color: var(--r-causes); padding: 3px 0; }\n\n.vl-workspace .ca-flip { margin-top: 10px; border: 1.5px dashed var(--ink-3); border-radius: 8px; padding: 8px 12px; color: var(--ink-2); }\n\n.vl-workspace .ca-flip span, .vl-workspace .an-b span { display: block; font-size: 11.5px; letter-spacing: .06em; color: var(--ink-3); }\n\n\n\n.vl-workspace .an { display: grid; grid-template-columns: minmax(0, 1fr) 32px minmax(0, 1fr); gap: 6px 0; align-items: stretch; }\n\n.vl-workspace .an-h { font-size: 12px; color: var(--ink-3); padding: 0 4px; }\n\n.vl-workspace .an-r, .vl-workspace .an-l { border-radius: 8px; padding: 7px 11px; font-size: 14px; }\n\n.vl-workspace .an-r { background: var(--accent-soft); }\n\n.vl-workspace .an-l { background: var(--marker); color: var(--marker-ink); }\n\n.vl-workspace .an-x { display: flex; align-items: center; justify-content: center; color: var(--ink-3); }\n\n.vl-workspace .an-b { border: 1.5px dashed var(--ink-3); border-radius: 8px; padding: 8px 12px; color: var(--ink-2); font-size: 14px; }\n\n\n\n.vl-workspace .ly { border: 1.5px solid var(--ink-3); border-radius: 10px; padding: 8px 10px 10px; background: color-mix(in srgb, var(--accent-soft) 35%, var(--sheet)); }\n\n.vl-workspace .ly .ly { margin-top: 8px; background: color-mix(in srgb, var(--accent-soft) 70%, var(--sheet)); }\n\n.vl-workspace .ly .ly .ly { background: var(--sheet); }\n\n.vl-workspace .ly .ly .ly .ly { background: color-mix(in srgb, var(--accent-soft) 35%, var(--sheet)); }\n\n.vl-workspace .ly-h b { font-weight: 650; font-size: 14px; }\n\n.vl-workspace .ly-label { font-size: 12px; color: var(--ink-3); }\n\n\n\n.vl-workspace .in-code pre { margin: 0; background: var(--code-bg); border-radius: 8px; padding: 10px 0; overflow-x: auto; font: 12.5px/1.7 var(--f-mono); }\n\n.vl-workspace .in-l { display: block; padding: 0 12px 0 0; white-space: pre; }\n\n.vl-workspace .in-l i { display: inline-block; width: 34px; text-align: right; padding-right: 10px; color: var(--ink-3); font-style: normal; user-select: none; }\n\n.vl-workspace .in-l.mk { background: color-mix(in srgb, var(--marker) 55%, transparent); }\n\n.vl-workspace .in-l em { font-style: normal; display: inline-flex; width: 17px; height: 17px; margin-left: 8px; align-items: center; justify-content: center; border-radius: 50%; background: var(--accent); color: var(--accent-ink); font-size: 10.5px; vertical-align: 1px; }\n\n.vl-workspace .in-notes { margin: 0; padding-left: 1.4em; font-size: 14px; }\n\n.vl-workspace .in-rows { margin: 0; display: grid; gap: 0; border: 1px solid var(--rule); border-radius: 8px; overflow: hidden; }\n\n.vl-workspace .in-rows div { display: grid; grid-template-columns: minmax(100px, max-content) minmax(0, 1fr); gap: 14px; padding: 7px 12px; border-top: 1px solid var(--rule); font-size: 14px; }\n\n.vl-workspace .in-rows div:first-child { border-top: 0; }\n\n.vl-workspace .in-rows dt { color: var(--ink-3); }\n\n.vl-workspace .in-rows dd { margin: 0; font-family: var(--f-mono); font-size: 13px; overflow-wrap: anywhere; }\n\n\n\n.vl-workspace .tl { list-style: none; margin: 0; padding: 0; }\n\n.vl-workspace .tl li { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; padding: 9px 0; border-top: 1px solid var(--rule); }\n\n.vl-workspace .tl li:first-child { border-top: 0; }\n\n.vl-workspace .tl .when { font: 12px/1.8 var(--f-mono); color: var(--ink-3); }\n\n.vl-workspace .tl b { font-weight: 650; }\n\n\n\n.vl-workspace .sc { display: flex; flex-direction: column; gap: 8px; }\n\n.vl-workspace .sc-r { display: grid; grid-template-columns: minmax(80px, 160px) minmax(0, 1fr) auto; gap: 10px; align-items: center; font-size: 14px; }\n\n.vl-workspace .sc-bar { height: 12px; border-radius: 99px; background: var(--code-bg); overflow: hidden; }\n\n.vl-workspace .sc-bar i { display: block; height: 100%; border-radius: inherit; background: var(--accent); }\n\n.vl-workspace .sc-v { font: 12.5px/1 var(--f-mono); color: var(--ink-2); white-space: nowrap; }\n\n\n\n.vl-workspace .fm { overflow-x: auto; font-size: 1.15em; padding: 6px 0; text-align: center; }\n\n.vl-workspace .fm-parts { margin: 0; display: grid; gap: 4px; font-size: 14px; }\n\n.vl-workspace .fm-parts div { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 10px; }\n\n.vl-workspace .fm-parts dt { text-align: right; font-family: var(--f-mono); }\n\n.vl-workspace .fm-parts dd { margin: 0; color: var(--ink-2); }\n\n\n\n.vl-workspace .lesson-head { padding: calc(4vh / var(--z)) 0 6px; }\n\n.vl-workspace .lh-course { margin: 0 0 4px; font-size: 13px; color: var(--ink-3); }\n\n.vl-workspace .lesson-head h1 { font: 700 28px/1.3 var(--f-display); margin: 0 0 6px; }\n\n.vl-workspace .lh-meta { margin: 0; font-size: 14px; color: var(--ink-2); display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: center; }\n\n.vl-workspace .part { display: flex; align-items: baseline; gap: 10px; margin: 34px 0 18px; padding-bottom: 8px; border-bottom: 2px solid var(--ink); font: 700 22px/1.3 var(--f-display); scroll-margin-top: 12px; }\n\n.vl-workspace .part small { display: inline; font: 400 13.5px/1.4 var(--f-body); color: var(--ink-3); }\n\n.vl-workspace .qa.lesson .q { font-size: 21px; }\n\n.vl-workspace .qa.asked { margin-left: 22px; }\n\n.vl-workspace .qa.asked .q { font-size: 17px; }\n\n.vl-workspace .qa.asked .a { box-shadow: none; }\n\n.vl-workspace .ts { color: var(--accent); cursor: pointer; border-radius: 4px; white-space: nowrap; font-variant-numeric: tabular-nums; }\n\n.vl-workspace .ts::before { content: '▶'; display: inline-block; font-size: .62em; margin-right: 3px; vertical-align: .14em; }\n\n.vl-workspace .ts:hover { background: var(--accent-soft); }\n\n.vl-workspace .md blockquote { margin: 0 0 .6em; padding: 6px 12px; border-left: 3px solid var(--r-causes); background: color-mix(in srgb, var(--r-causes) 7%, transparent); border-radius: 0 6px 6px 0; color: var(--ink-2); }\n\n.vl-workspace .md blockquote p:last-child { margin-bottom: 0; }\n\n.vl-workspace .shots { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }\n\n.vl-workspace .shot { margin: 0; display: flex; flex-direction: column; gap: 6px; }\n\n.vl-workspace .shot img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; border: 1px solid var(--rule); border-radius: 8px; background: var(--code-bg); cursor: zoom-in; }\n\n.vl-workspace .shot figcaption { font-size: 12.5px; line-height: 1.5; color: var(--ink-2); }\n\n.vl-workspace .modal-body img.zoom { display: block; max-width: 100%; margin: 0 auto; border-radius: 6px; }\n\n.vl-workspace .modal-box:has(img.zoom) { width: min(1200px, 100%); }\n\n.vl-workspace .fold { border: 1px solid var(--rule); border-radius: 8px; background: var(--paper); }\n\n.vl-workspace .fold > summary { padding: 8px 12px; cursor: pointer; font-size: 14px; color: var(--ink-2); list-style-position: inside; }\n\n.vl-workspace .fold > summary:hover { color: var(--ink); }\n\n.vl-workspace .fold[open] > summary { border-bottom: 1px solid var(--rule); color: var(--ink); }\n\n.vl-workspace .fold > .md { padding: 10px 14px 12px; font-size: 14px; }\n\n.vl-workspace .fold-raw > .md { max-height: 460px; overflow-y: auto; color: var(--ink-2); }\n\n.vl-workspace .fold-quiz { background: var(--sheet); }\n\n.vl-workspace .fold-quiz > summary { color: var(--ink); font-size: 15px; line-height: 1.6; }\n\n.vl-workspace .fold-quiz > .md { font-size: 14.5px; }\n\n\n\n.vl-workspace .st { display: grid; row-gap: 12px; }\n\n.vl-workspace .st-frame { grid-area: 1 / 1; display: flex; flex-direction: column; gap: 10px; }\n\n.vl-workspace .st-frame:not(.on) { visibility: hidden; }\n\n.vl-workspace .st-bar { grid-area: 2 / 1; }\n\n.vl-workspace .st-cap { font-size: 15.5px; color: var(--ink); }\n\n.vl-workspace .st-bar { display: flex; align-items: center; gap: 10px; }\n\n.vl-workspace .st-dots { display: flex; gap: 6px; flex: 1; justify-content: center; }\n\n.vl-workspace .st-dot { width: 9px; height: 9px; padding: 0; border: 0; border-radius: 50%; background: var(--rule); cursor: pointer; }\n\n.vl-workspace .st-dot.on { background: var(--accent); }\n\n.vl-workspace .st-bar .btn:disabled { visibility: hidden; }\n\n\n.vl-workspace .st.layer .st-pic { grid-area: 2 / 1; }\n\n.vl-workspace .st.layer .st-bar { grid-area: 3 / 1; }\n\n.vl-workspace .st-pic [data-step] { transition: opacity .35s; }\n\n.vl-workspace .st-pic .st-off { opacity: 0; visibility: hidden; transition: none; }\n\n\n.vl-workspace .st.says .st-frame { display: none; }\n\n.vl-workspace .st.says .st-pic { grid-area: 1 / 1; }\n\n.vl-workspace .st.says .st-bar { grid-area: 2 / 1; }\n\n.vl-workspace .st-pic [data-say] { transition: opacity .35s; }\n\n.vl-workspace .st-pic .st-said { opacity: .5; }\n\n\n.vl-workspace .parts-nav { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--rule); border-radius: 9px; background: var(--paper); }\n\n.vl-workspace .parts-nav button { border: 0; background: none; padding: 4px 12px; border-radius: 7px; font-size: 13.5px; color: var(--ink-2); cursor: pointer; }\n\n.vl-workspace .parts-nav button:hover { color: var(--ink); }\n\n.vl-workspace .parts-nav button.on { background: var(--sheet); color: var(--ink); font-weight: 600; box-shadow: 0 1px 2px rgba(22, 32, 43, .08); }\n\n\n.vl-workspace .vid { position: fixed; right: 20px; bottom: 120px; z-index: 45; width: 440px; max-width: calc(100vw - 24px); background: var(--sheet); border: 1px solid var(--rule); border-radius: 12px; box-shadow: var(--shadow), 0 12px 40px rgba(22, 32, 43, .18); overflow: hidden; }\n\n.vl-workspace .vid.big { width: min(820px, calc(100vw - 24px)); }\n\n.vl-workspace .vid-head { display: flex; align-items: center; gap: 6px; padding: 5px 6px 5px 12px; cursor: move; user-select: none; touch-action: none; }\n\n.vl-workspace .vid-head b { flex: 1; min-width: 0; font-size: 13px; font-weight: 600; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n\n.vl-workspace .vid video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #000; }\n\n\n\n.vl-workspace .modal { position: fixed; inset: 0; z-index: 60; background: rgba(16, 22, 30, .45); display: flex; align-items: center; justify-content: center; padding: 20px; }\n\n.vl-workspace .modal-box { background: var(--sheet); border-radius: var(--r); box-shadow: var(--shadow); width: min(760px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; }\n\n.vl-workspace .modal-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--rule); }\n\n.vl-workspace .modal-body { padding: 16px 20px 24px; overflow: auto; }\n\n.vl-workspace .modal-body pre.raw { white-space: pre-wrap; font: 13px/1.6 var(--f-mono); margin: 0; }\n\n.vl-workspace .toast { position: fixed; left: 50%; bottom: calc(20px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); background: var(--ink); color: var(--paper); padding: 8px 14px; border-radius: 8px; font-size: 13px; z-index: 70; max-width: calc(100% - 32px); }\n\n.vl-workspace .undo { position: fixed; left: 50%; bottom: calc(62px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 69; display: flex; align-items: center; gap: 10px; max-width: calc(100% - 32px); padding: 6px 6px 6px 14px; border: 1px solid var(--rule); border-radius: 999px; background: var(--sheet); box-shadow: var(--shadow); color: var(--ink-2); font-size: 13px; }\n\n.vl-workspace .undo[hidden] { display: none; }\n\n.vl-workspace .undo button { flex: none; border: 1px solid var(--accent); border-radius: 999px; background: var(--sheet); color: var(--accent); padding: 5px 12px; font: inherit; font-weight: 600; cursor: pointer; }\n\n.vl-workspace .undo button:hover { background: var(--accent-soft); }\n\n\n\n.vl-workspace .src-box { margin: 14px 0 4px; display: flex; flex-direction: column; gap: 8px; }\n\n.vl-workspace .src-item { border: 1px solid var(--rule); border-radius: 8px; background: var(--paper); padding: 9px 12px; font-size: 13.5px; overflow-wrap: anywhere; }\n\n.vl-workspace .src-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; font-weight: 600; }\n\n.vl-workspace .src-id { flex: none; font: 600 12px/1 var(--f-mono); color: var(--accent); background: var(--accent-soft); border-radius: 4px; padding: 3px 5px; }\n\n.vl-workspace .src-chip { font-size: 11.5px; font-weight: 500; border-radius: 999px; padding: 2px 8px; background: var(--code-bg); color: var(--ink-2); }\n\n.vl-workspace .src-chip.ok { background: color-mix(in srgb, var(--ok) 14%, transparent); color: var(--ok); }\n\n.vl-workspace .src-chip.warn { background: color-mix(in srgb, var(--r-contrast) 12%, transparent); color: var(--r-contrast); }\n\n.vl-workspace .src-chip.dim { color: var(--ink-3); }\n\n.vl-workspace .src-note { margin: 6px 0 0; color: var(--ink-2); font-size: 13px; }\n\n.vl-workspace .src-quote { margin: 8px 0 0; padding: 6px 10px; border-left: 3px solid var(--accent); background: var(--sheet); font-size: 13px; color: var(--ink); }\n\n.vl-workspace .src-quote small { display: block; margin-top: 4px; color: var(--ink-3); font-size: 11.5px; }\n\n.vl-workspace .src-ex { margin-top: 6px; font-size: 12.5px; color: var(--ink-2); }\n\n.vl-workspace .src-ex summary { cursor: pointer; color: var(--ink-3); }\n\n.vl-workspace .src-ex-body { white-space: pre-wrap; max-height: 260px; overflow: auto; padding: 8px 10px; background: var(--sheet); border-radius: 6px; margin-top: 6px; font-size: 12.5px; }\n\n.vl-workspace .src-snap { margin-top: 6px; }\n\n.vl-workspace .refs-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }\n\n.vl-workspace .ref-chip { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; border: 1px solid var(--rule); border-radius: 999px; background: var(--sheet); padding: 2px 8px 2px 10px; font-size: 12px; color: var(--ink-2); }\n\n.vl-workspace .ref-chip button { border: 0; background: none; padding: 0 2px; cursor: pointer; color: var(--ink-3); font-size: 14px; line-height: 1; }\n\n\n.vl-workspace .p-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; }\n\n.vl-workspace .p-row > input[type=\"text\"], .vl-workspace .p-row > input[type=\"url\"] { flex: 1; min-width: 160px; border: 1px solid var(--rule); border-radius: 6px; padding: 6px 9px; background: var(--sheet); font: inherit; font-size: 13.5px; color: var(--ink); }\n\n.vl-workspace .p-ta { width: 100%; box-sizing: border-box; border: 1px solid var(--rule); border-radius: 6px; padding: 8px 10px; background: var(--sheet); font: inherit; font-size: 13.5px; color: var(--ink); line-height: 1.55; resize: vertical; margin: 4px 0; }\n\n.vl-workspace .p-in { width: 100%; box-sizing: border-box; border: 1px solid var(--rule); border-radius: 6px; padding: 6px 10px; background: var(--sheet); font: inherit; font-size: 13.5px; color: var(--ink); margin: 4px 0; }\n\n.vl-workspace .p-label { display: block; margin: 12px 0 2px; font-size: 13px; font-weight: 600; color: var(--ink-2); }\n\n.vl-workspace .mat-item { border: 1px solid var(--rule); border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; background: var(--sheet); }\n\n.vl-workspace .mat-top { display: flex; align-items: flex-start; gap: 8px; }\n\n.vl-workspace .mat-top b { flex: 1; min-width: 0; font-size: 14px; overflow-wrap: anywhere; }\n\n.vl-workspace .mat-thumb { display: block; max-width: 180px; max-height: 110px; border-radius: 6px; border: 1px solid var(--rule); margin-top: 6px; cursor: zoom-in; }\n\n.vl-workspace .cmp-item { display: flex; align-items: flex-start; gap: 8px; border-bottom: 1px solid var(--rule); padding: 8px 2px; }\n\n.vl-workspace .cmp-item input { margin-top: 5px; flex: none; }\n\n.vl-workspace .cmp-item > div { flex: 1; min-width: 0; }\n\n.vl-workspace .cmp-item p { margin: 3px 0 0; font-size: 12.5px; color: var(--ink-2); }\n\n\n@media (max-width: 720px) {\n\n  .vl-workspace .grid { padding-left: 14px; padding-right: 14px; }\n\n  .vl-workspace .a { padding: 16px; }\n\n  .vl-workspace .q { font-size: 18px; }\n\n\n}\n\n@media (prefers-reduced-motion: reduce) {\n\n  .vl-workspace *, .vl-workspace *::before, .vl-workspace *::after { transition: none !important; animation: none !important; }\n\n\n}\n\n.vl-workspace #btn-export { text-decoration: none; }\n\n.vl-workspace .page-jump { display: none; max-width: 180px; min-width: 0; height: 32px; appearance: auto; -webkit-appearance: menulist; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px solid var(--rule); background: var(--sheet); color: var(--ink); border-radius: 8px; padding: 4px 8px; font-size: 13px; line-height: 1.3; }\n\n@media (max-width: 1439px) {\n .vl-workspace .page-jump { display: block; }\n\n}\n\n@media (max-width: 900px) {\n .vl-workspace .crumb-wrap.mid { display: none !important; }\n\n}\n\n@media (max-width: 720px) {\n\n  .vl-workspace .top { gap: 8px; padding: 8px 10px; }\n\n  .vl-workspace .page-jump { flex: 1; max-width: none; min-width: 92px; padding: 4px 6px; font-size: 12.5px; }\n\n  .vl-workspace .top .crumbs { flex: 1 1 34%; }\n\n  .vl-workspace .crumb, .vl-workspace .crumb-cur { font-size: 15px; }\n\n  .vl-workspace .crumbs .tedit { padding: 3px 4px; font-size: 12px; }\n\n  .vl-workspace .crumb-wrap { flex: none; max-width: 42%; }\n\n  .vl-workspace .crumb-wrap:last-child { flex: 1; max-width: none; }\n\n\n}\n\n.vl-workspace .crumb-cur { padding: 2px 6px; font: 700 18px/1.3 var(--f-display); color: var(--ink); min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n\n.vl-workspace .crumb-sep { flex: none; }\n\n.vl-workspace .run-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); display: inline-block; }\n\n.vl-workspace .run-dot.dim { opacity: .45; }\n\n.vl-workspace .run-jump { border: 0; background: var(--accent-soft); color: var(--accent); border-radius: 6px; padding: 1px 8px; margin-left: 6px; font-size: 12.5px; line-height: 1.5; cursor: pointer; }\n\n.vl-workspace .run-jump:hover { text-decoration: underline; }\n\n.vl-workspace .mb-q.mb-pend { color: var(--accent); font-weight: 600; }\n\n.vl-workspace .toast.clickable { cursor: pointer; border-color: var(--accent); }\n\n\n.vl-workspace .vl-export #ask-form, .vl-workspace .vl-export .btn.home, .vl-workspace .vl-export #btn-export, .vl-workspace .vl-export #btn-video, .vl-workspace .vl-export #vid, .vl-workspace .vl-export #selbar, .vl-workspace .vl-export #cpop, .vl-workspace .vl-export #undo { display: none !important; }\n\n\n.vl-workspace{position:fixed;inset:0;z-index:4500;height:100vh;width:100vw;overflow:hidden;background:var(--paper);isolation:isolate}\n.vl-workspace .vl-app{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}\n.vl-workspace .btn.close-ws{margin-right:2px}\n.vl-workspace .ws-close-label{font-size:12px}\n.vl-workspace .ws-models-btn[hidden]{display:none}\n.vl-workspace .ws-models-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}\n.vl-workspace .ws-model-card{border:1px solid var(--rule);border-radius:10px;background:var(--paper);padding:12px;display:flex;flex-direction:column;gap:8px}\n.vl-workspace button.ws-model-card{font:inherit;color:inherit;text-align:left;cursor:pointer}\n.vl-workspace button.ws-model-card:hover{border-color:var(--accent)}\n.vl-workspace .ws-model-card h3{margin:0;font-size:13px;color:var(--ink-2);font-weight:600}\n.vl-workspace .ws-model-card .md{font-size:13px}\n.vl-workspace .ws-empty{padding:40px 0;text-align:center;color:var(--ink-3)}\n.vl-workspace .toast{bottom:calc(92px + env(safe-area-inset-bottom, 0px))}\n.vl-workspace .undo{bottom:calc(134px + env(safe-area-inset-bottom, 0px))}\n"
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


    const GLOBAL_CSS = `
.dsh-learn-card{position:relative;margin:12px 0 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);overflow:visible;max-width:100%;box-shadow:0 1px 2px rgba(15,23,42,.04);--paper:#f2f4f7;--sheet:#ffffff;--ink:#16202b;--ink-2:#465363;--ink-3:#7a8491;--rule:#dce1e7;--accent:#2e44c6;--accent-soft:#e8ebfb;--marker:#ffe07a;--ok:#1c7a51;--r-causes:#b4590a;--r-contrast:#b3261e;--code-bg:#edf0f4}
.dsh-learn-head-actions{display:flex;align-items:center;gap:4px;margin-left:auto;flex:none}
.dsh-learn-card-btn{font:inherit;font-size:12px;line-height:1.4;padding:4px 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap}
.dsh-learn-card-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-learn-native{margin:12px 0 14px;border:none;background:transparent;box-shadow:none}
.vl-workspace.vl-inline{position:relative;inset:auto;z-index:auto;height:auto;width:100%;max-width:100%;overflow:visible;background:var(--sheet);isolation:isolate;border:1px solid var(--dsw-alias-border-l1,var(--rule));border-radius:14px;padding:12px 14px;margin:0;box-shadow:none;font:14px/1.65 var(--f-body);--paper:#F2F4F7;--sheet:#FFFFFF;--ink:#16202B;--ink-2:#465363;--ink-3:#7A8491;--rule:#DCE1E7;--accent:#2E44C6;--accent-ink:#FFFFFF;--accent-soft:#E8EBFB;--marker:#FFE07A;--marker-ink:#352A00;--sel:rgba(46,68,198,.18);--ok:#1C7A51;--ok-soft:#DDF1E6;--code-bg:#EDF0F4}
body:not([data-ds-dark-theme]) .vl-workspace,html[data-ds-theme-source="light"] .vl-workspace{--paper:#F2F4F7;--sheet:#FFFFFF;--ink:#16202B;--ink-2:#465363;--ink-3:#7A8491;--rule:#DCE1E7;--accent:#2E44C6;--accent-ink:#FFFFFF;--accent-soft:#E8EBFB;--marker:#FFE07A;--marker-ink:#352A00;--sel:rgba(46,68,198,.18);--ok:#1C7A51;--ok-soft:#DDF1E6;--code-bg:#EDF0F4;--r-contains:#2E44C6;--r-isa:#6B4FBB;--r-needs:#0F7B8A;--r-causes:#B4590A;--r-contrast:#B3261E;--r-extends:#1C7A51;--r-example:#7A8491}
body[data-ds-dark-theme] .vl-workspace,html[data-ds-theme-source="dark"] .vl-workspace{--paper:#0F141A;--sheet:#161C24;--ink:#E3E8EE;--ink-2:#A8B2BE;--ink-3:#737E8A;--rule:#27303B;--accent:#8D9CFF;--accent-ink:#0F141A;--accent-soft:#222A4D;--marker:#D8B43F;--marker-ink:#171200;--sel:rgba(141,156,255,.32);--ok:#5BC693;--ok-soft:#163126;--code-bg:#1C242E;--r-contains:#8D9CFF;--r-isa:#B9A4F5;--r-needs:#5CC3D1;--r-causes:#F0A35E;--r-contrast:#F2867C;--r-extends:#5BC693;--r-example:#9AA4B0;--shadow:0 1px 2px rgba(0,0,0,.3),0 8px 28px rgba(0,0,0,.35)}
body[data-ds-dark-theme] .vl-workspace [data-tag],html[data-ds-theme-source="dark"] .vl-workspace [data-tag]{--tc:color-mix(in srgb,var(--te) 18%,var(--sheet))}
.vl-workspace.vl-inline .vl-inline-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.vl-workspace.vl-inline .vl-inline-head .vt{font-size:14px;overflow-wrap:anywhere}
.vl-workspace.vl-inline .vl-inline-body{min-width:0}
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
      if (!view.kind || !Object.prototype.hasOwnProperty.call(LEARN_VIEW_KINDS, view.kind)) throw new Error('不支持的图块类型')
      if (view.kind === 'draw' && (typeof view.svg !== 'string' || !view.svg.trim())) throw new Error('图块没有 SVG')
      if (view.kind === 'steps' && !Array.isArray(view.steps) && (typeof view.svg !== 'string' || !view.svg.trim())) throw new Error('图块没有步骤或 SVG')
      return view
    }

    function ensureWorkspaceStyles() {
      if (typeof document === 'undefined') return
      if (document.querySelector('style[data-dsh-learn-ws-css]')) return
      const style = document.createElement('style')
      style.dataset.dshLearnWsCss = '1'
      style.textContent = WORKSPACE_CSS
      document.head.appendChild(style)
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

    const nativeStepAt = new Map()
    const nativeRenderer = createLearnFigureRenderer({
      md(src) {
        const text = String(src == null ? '' : src)
        if (window.marked && window.DOMPurify) {
          ensureLearnPurifyHooks()
          try { return window.DOMPurify.sanitize(window.marked.parse(text, { breaks: true, gfm: true })) } catch { /* fallback */ }
        }
        const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
        return text.split(/\n{2,}/).map((p) => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join('')
      },
      fallbackSvg: (svg) => sanitizeSvg(svg, 'lvf-'),
    })

    function viewStepKey(sessionId, code) {
      const text = String(code || '')
      let hash = 5381
      for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
      return `${sessionId || ''}:${text.length}:${(hash >>> 0).toString(36)}`
    }

    function LearnViewCard(props) {
      const view = props.view
      const sessionId = props.sessionId
      const editable = props.editable
      const bodyRef = React.useRef(null)
      const stepKey = viewStepKey(sessionId, props.code)
      const [vendorReady, setVendorReady] = React.useState(() => Boolean(window.marked && window.DOMPurify && window.katex))
      ensureWorkspaceStyles()

      React.useEffect(() => {
        let cancelled = false
        ensureWorkspaceVendor().then(() => { if (!cancelled) setVendorReady(true) })
        return () => { cancelled = true }
      }, [])

      const innerHtml = React.useMemo(() => nativeRenderer.viewInnerHTML(view, false), [view, vendorReady])

      React.useLayoutEffect(() => {
        const host = bodyRef.current
        if (!host) return
        fixLearnViewDrawings(host)
        const saved = nativeStepAt.get(stepKey) || 0
        host.querySelectorAll('.st').forEach((st) => {
          applyLearnStep(st, st.dataset.key ? (nativeStepAt.get(st.dataset.key) || 0) : saved)
        })
      }, [innerHtml, stepKey])

      if (!innerHtml) return props.children || null

      const onBodyClick = (event) => {
        const target = event.target instanceof Element ? event.target.closest('[data-stmove], [data-stgo]') : null
        if (!target || !event.currentTarget.contains(target)) return
        const st = target.closest('.st')
        if (!st) return
        event.preventDefault()
        event.stopPropagation()
        const dots = [...st.querySelectorAll('.st-dot')]
        const cur = Math.max(0, dots.findIndex((d) => d.classList.contains('on')))
        const next = target.dataset.stgo != null ? Number(target.dataset.stgo) : cur + Number(target.dataset.stmove || 0)
        const applied = applyLearnStep(st, next)
        nativeStepAt.set(stepKey, applied)
        if (nativeStepAt.size > 300) nativeStepAt.delete(nativeStepAt.keys().next().value)
      }

      const openMap = () => {
        try { window.dispatchEvent(new CustomEvent(OPEN_MAP_EVENT, { detail: { sessionId } })) } catch { /* ignore */ }
      }
      const openPage = () => {
        try { window.dispatchEvent(new CustomEvent(OPEN_PAGE_EVENT, { detail: { sessionId } })) } catch { /* ignore */ }
      }

      const title = typeof view.title === 'string' && view.title.trim() ? view.title.trim() : (LEARN_VIEW_KINDS[view.kind] || '图')
      const alt = typeof view.alt === 'string' ? view.alt.trim() : ''

      return h('div', {
        className: 'dsh-learn-card dsh-learn-native', 'data-dsh-learn-card': '1',
        'aria-label': alt || title,
      },
        h('div', { className: 'vl-workspace vl-inline', 'data-kind': view.kind },
          h('div', { className: 'vl-inline-head' },
            h('span', { className: 'vt' }, title),
            editable ? h('div', { className: 'dsh-learn-head-actions' },
              h(LearnButton, { onClick: openPage, title: '在学习页中查看' }, '学习页'),
              h(LearnButton, { onClick: openMap, title: '打开学习地图' }, '学习地图'),
            ) : null,
          ),
          h('div', { ref: bodyRef, className: 'vl-inline-body', onClick: onBodyClick, dangerouslySetInnerHTML: { __html: innerHtml } }),
        ),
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
        view: parsed.view, code: props.code, sessionId: props.sessionId, editable: learn, children: props.children,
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
      ensureWorkspaceStyles()
      return ReactDOM.createPortal(
        h(React.Fragment, null,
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
