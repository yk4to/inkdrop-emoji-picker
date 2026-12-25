import matter from 'white-matter'

export interface TextChange {
  from: number
  to: number
  insert: string
}

const FRONT_MATTER = /^(---[ \t]*\n)((?:[^\n]*\n)*?)---[ \t]*(?:\n|$)/
const EMOJI_KEY = /^(?:emoji|"emoji"|'emoji')[ \t]*:(?=[ \t]|$)/
const TRAILING_COMMENT = /^[ \t]*(?:"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\n]*?)([ \t]+#[^\n]*)?$/
const CONTINUATION = /^(?:[ \t]+\S|-(?:[ \t]|$))/
const EMOJI = /^(?:\p{RGI_Emoji}|\p{Extended_Pictographic})$/v

export function readEmoji(doc: string): string | undefined {
  const { emoji } = matter(doc).data
  return typeof emoji === 'string' && EMOJI.test(emoji) ? emoji : undefined
}

/** Returns the smallest edit that sets the emoji, or null if the front matter can't be edited safely. */
export function changeEmoji(doc: string, emoji: string | undefined): TextChange | null {
  const change = buildChange(doc, emoji)
  const result = doc.slice(0, change.from) + change.insert + doc.slice(change.to)
  return matter(result).data.emoji === emoji ? change : null
}

function buildChange(doc: string, emoji: string | undefined): TextChange {
  // "#" and "*" have a meaning in YAML, and the keycap emojis start with them
  const value = emoji && /^[#*]/.test(emoji) ? `"${emoji}"` : emoji
  const block = FRONT_MATTER.exec(doc)
  if (!block) {
    return { from: 0, to: 0, insert: value ? `---\nemoji: ${value}\n---\n` : '' }
  }

  const [whole, opening, yaml] = block
  const lines = yaml.split('\n').slice(0, -1)
  const start = lines.findIndex(line => EMOJI_KEY.test(line))
  if (start === -1) {
    const end = opening.length + yaml.length
    return { from: end, to: end, insert: value ? `emoji: ${value}\n` : '' }
  }

  let end = start + 1
  for (let i = end; i < lines.length; i++) {
    if (CONTINUATION.test(lines[i])) end = i + 1
    else if (lines[i].trim()) break
  }

  const rest = [...lines.slice(0, start), ...lines.slice(end)]
  if (!value && rest.every(line => !line.trim())) {
    return { from: 0, to: whole.length, insert: '' }
  }

  const offsetOf = (index: number) =>
    opening.length + lines.slice(0, index).reduce((sum, line) => sum + line.length + 1, 0)
  const key = EMOJI_KEY.exec(lines[start])![0]
  const comment = TRAILING_COMMENT.exec(lines[start].slice(key.length))?.[1] ?? ''
  return {
    from: offsetOf(start),
    to: offsetOf(end),
    insert: value ? `${key} ${value}${comment}\n` : ''
  }
}
