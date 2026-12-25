import {
  EmojiPicker,
  type EmojiPickerListCategoryHeaderProps,
  type EmojiPickerListEmojiProps,
  type SkinTone
} from 'frimousse'
import { useState } from 'react'

import { loadEmojiData } from './emoji-data'
import { getEnv } from './env'

const COLUMNS = 9

function CategoryHeader({ category, ...props }: EmojiPickerListCategoryHeaderProps) {
  return (
    <div {...props} className="emoji-picker-category">
      {category.label}
    </div>
  )
}

function Emoji({ emoji, ...props }: EmojiPickerListEmojiProps) {
  return (
    <button {...props} className="emoji-picker-emoji">
      {emoji.emoji}
    </button>
  )
}

const components = { CategoryHeader, Emoji }

// StreamlineIcon comes from Inkdrop's component registry; it is not created in render.
/* oxlint-disable react/static-components */
export function EmojiMenu({ onSelect }: { onSelect: (emoji: string) => void }) {
  const { components: registry, config } = getEnv()
  const StreamlineIcon = registry.getComponentClass('StreamlineIcon')!
  const skinTone = config.get('emoji-picker.skinTone') as SkinTone | undefined
  // A new function on every mount, because frimousse caches the data per function
  const [resolveEmojiData] = useState(() => () => loadEmojiData())

  return (
    <EmojiPicker.Root
      columns={COLUMNS}
      sticky={false}
      skinTone={skinTone}
      resolveEmojiData={resolveEmojiData}
      onEmojiSelect={({ emoji }) => onSelect(emoji)}
    >
      <div className="ui left icon search input dropdown-search">
        <EmojiPicker.Search type="text" autoFocus placeholder="Search emoji..." />
        <span className="svg-icon-container">
          <StreamlineIcon name="search" />
        </span>
      </div>
      <EmojiPicker.Viewport className="emoji-picker-viewport">
        <EmojiPicker.Empty className="emoji-picker-empty">No emoji found</EmojiPicker.Empty>
        <EmojiPicker.List components={components} />
      </EmojiPicker.Viewport>
    </EmojiPicker.Root>
  )
}
