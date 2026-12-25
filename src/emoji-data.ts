import type { EmojiData } from 'frimousse'
import source from 'virtual:emoji-data'

import { getFrequentEmojis } from './frequent-emojis'

const FREQUENT_CATEGORY = -1
const SIZE = 16

let supported: EmojiData['emojis'] | undefined

export function loadEmojiData(): EmojiData {
  const emojis = getSupportedEmojis()
  const frequent = getFrequentEmojis().flatMap(value => {
    const found = emojis.find(({ emoji }) => emoji === value)
    return found ? [{ ...found, category: FREQUENT_CATEGORY }] : []
  })
  if (frequent.length === 0) return { ...source, emojis }

  return {
    ...source,
    emojis: [...frequent, ...emojis],
    categories: [{ index: FREQUENT_CATEGORY, label: 'Frequently used' }, ...source.categories]
  }
}

export function getSupportedEmojis() {
  return (supported ??= filterSupported(source.emojis))
}

/** Skin tones are left out, so that the count doesn't depend on the current setting. */
export function toBaseEmoji(value: string): string {
  const found = getSupportedEmojis().find(
    ({ skins }) => skins && Object.values(skins).includes(value)
  )
  return found?.emoji ?? value
}

function filterSupported(emojis: EmojiData['emojis']) {
  const canRender = createRenderCheck()
  const hasFlags = canRender('🇯🇵')
  return emojis.filter(({ emoji, version, countryFlag }) => {
    if (countryFlag) return hasFlags
    return version < 14 || canRender(emoji)
  })
}

/** Missing emojis are drawn without color, or as several glyphs. */
function createRenderCheck() {
  const canvas = new OffscreenCanvas(SIZE * 2, SIZE * 2)
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.font = `${SIZE}px sans-serif`
  context.textBaseline = 'top'
  const maxWidth = context.measureText('😀').width * 1.5

  return (emoji: string) => {
    if (context.measureText(emoji).width > maxWidth) return false
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillText(emoji, 0, 0)
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] !== data[i + 1] || data[i + 1] !== data[i + 2]) return true
    }
    return false
  }
}
