import emojis from 'emojibase-data/en/data.json' with { type: 'json' }
import messages from 'emojibase-data/en/messages.json' with { type: 'json' }
import { defineConfig } from 'tsdown'

const COMPONENT_GROUP = 2
const REGIONAL_FLAG_SUBGROUPS = messages.subgroups
  .filter(({ key }) => key === 'country-flag' || key === 'subdivision-flag')
  .map(({ order }) => order)

const SKIN_TONES = ['light', 'medium-light', 'medium', 'medium-dark', 'dark']

/** Bundles only the parts of the Emojibase data that the picker uses. */
function emojiData() {
  const id = 'virtual:emoji-data'
  const data = {
    locale: 'en',
    emojis: emojis
      .filter(({ group }) => group !== undefined && group !== COMPONENT_GROUP)
      .map(({ emoji, group, label, version, tags = [], subgroup, skins }) => ({
        emoji,
        category: group,
        label,
        version,
        tags,
        ...(REGIONAL_FLAG_SUBGROUPS.includes(subgroup!) && { countryFlag: true }),
        ...(skins && {
          skins: Object.fromEntries(
            skins.flatMap(skin =>
              typeof skin.tone === 'number' ? [[SKIN_TONES[skin.tone - 1], skin.emoji]] : []
            )
          )
        })
      })),
    categories: messages.groups
      .filter(({ order }) => order !== COMPONENT_GROUP)
      .map(({ order, message }) => ({ index: order, label: message })),
    skinTones: Object.fromEntries(messages.skinTones.map(({ key, message }) => [key, message]))
  }
  return {
    name: 'emoji-data',
    resolveId: (source: string) => (source === id ? `\0${id}` : undefined),
    load: (source: string) =>
      source === `\0${id}` ? { code: JSON.stringify(data), moduleType: 'json' as const } : undefined
  }
}

export default defineConfig({
  entry: ['src/index.ts'],
  outDir: 'lib',
  format: ['esm'],
  minify: true,
  sourcemap: true,
  clean: true,
  outExtensions: () => ({ js: '.js' }),
  treeshake: true,
  // frimousse reads it, and Inkdrop is going to turn off Node.js in its windows
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [emojiData()],
  deps: {
    neverBundle: ['inkdrop', /^react($|\/)/, /^@codemirror\//]
  }
})
