import { renderToString } from 'react-dom/server'
import App from './App'

interface HtmlAttribute {
  name: string
  value: string | undefined
}

interface RootOpening {
  tagName: string
  openingEnd: number
  closingStart: number
}

function parseAttributes(source: string): HtmlAttribute[] {
  const attributes: HtmlAttribute[] = []
  const pattern = /(?:^|\s)([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  for (const match of source.matchAll(pattern)) {
    attributes.push({
      name: match[1].toLowerCase(),
      value: match[2] ?? match[3] ?? match[4],
    })
  }
  return attributes
}

export function renderPage(template: string): string {
  const roots: RootOpening[] = []
  const openingTagPattern = /<([a-z][\w:-]*)\b([^<>]*)>/gi

  for (const opening of template.matchAll(openingTagPattern)) {
    const idAttributes = parseAttributes(opening[2]).filter(({ name }) => name === 'id')
    if (!idAttributes.some(({ value }) => value === 'root')) continue
    if (idAttributes.length !== 1) {
      throw new Error('Expected the #root element to have exactly one id attribute.')
    }

    const openingEnd = opening.index! + opening[0].length
    const closingTag = new RegExp(`^\\s*<\\/${opening[1]}\\s*>`, 'i')
    const closing = closingTag.exec(template.slice(openingEnd))
    if (closing) {
      roots.push({
        tagName: opening[1],
        openingEnd,
        closingStart: openingEnd + closing.index + closing[0].lastIndexOf('</'),
      })
    } else {
      roots.push({ tagName: opening[1], openingEnd, closingStart: -1 })
    }
  }

  if (roots.length !== 1 || roots[0].closingStart < 0) {
    throw new Error(`Expected exactly one empty #root element in HTML template; found ${roots.length} root candidate(s).`)
  }

  const root = roots[0]
  const markup = renderToString(<App />)
  return `${template.slice(0, root.openingEnd)}${markup}${template.slice(root.closingStart)}`
}
