import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type IndexHtmlTransformContext } from 'vite'
import metadata from './src/data/metadata.json' with { type: 'json' }

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character] ?? character)

async function renderDevelopmentPage(html: string, context: IndexHtmlTransformContext) {
  const document = html
    .replace('%%TITLE%%', () => escapeHtml(metadata.title))
    .replace('%%DESCRIPTION%%', () => escapeHtml(metadata.description))
  if (!context.server) return document
  const { renderPage } = await context.server.ssrLoadModule('/src/entry-server.tsx')
  return renderPage(document)
}

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'lifecycle-html',
    transformIndexHtml: {
      order: 'pre',
      handler: renderDevelopmentPage,
    },
  }],
  build: { cssMinify: true },
})
