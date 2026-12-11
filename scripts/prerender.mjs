import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const templatePath = resolve(root, 'dist/index.html')
const serverPath = resolve(root, 'node_modules/.cache/lifecycle-prerender/entry-server.js')
const template = await readFile(templatePath, 'utf8')
const { renderPage } = await import(pathToFileURL(serverPath).href)
await writeFile(templatePath, renderPage(template))
