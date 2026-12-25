const STORAGE_KEY = 'emoji-picker.frequent'
const LIMIT = 18

type Counts = Record<string, number>

function readCounts(): Counts {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function getFrequentEmojis(): string[] {
  return Object.entries(readCounts())
    .sort(([, a], [, b]) => b - a)
    .slice(0, LIMIT)
    .map(([emoji]) => emoji)
}

export function countEmoji(emoji: string): void {
  const counts = readCounts()
  counts[emoji] = (counts[emoji] ?? 0) + 1
  localStorage.setItem(STORAGE_KEY, JSON.stringify(counts))
}
