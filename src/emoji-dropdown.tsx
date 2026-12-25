import type { Note } from 'inkdrop-model'
import { useId, useMemo, useRef, useState } from 'react'

import { toBaseEmoji } from './emoji-data'
import { EmojiMenu } from './emoji-menu'
import { getEnv } from './env'
import { countEmoji } from './frequent-emojis'
import { changeEmoji, readEmoji } from './front-matter'

interface EditorMetaProps {
  editingNote: Note
  isAccountReadOnly: boolean
  isInTrash: boolean
  isRevisionLocked: boolean
}

function applyEmoji(emoji: string | undefined) {
  const env = getEnv()
  const view = env.getActiveEditor()
  if (!view) return

  const changes = changeEmoji(view.state.doc.toString(), emoji)
  if (!changes) {
    env.notifications.addError('Could not update the emoji', {
      detail: 'Please check the front matter of this note.',
      dismissable: true
    })
    return
  }
  view.dispatch({ changes })
  if (emoji) countEmoji(toBaseEmoji(emoji))
}

// StreamlineIcon comes from Inkdrop's component registry; it is not created in render.
/* oxlint-disable react/static-components */
export function EmojiDropdown(props: EditorMetaProps) {
  const { editingNote, isAccountReadOnly, isInTrash, isRevisionLocked } = props
  const StreamlineIcon = getEnv().components.getComponentClass('StreamlineIcon')!

  const menuId = useId()
  const menuRef = useRef<HTMLDivElement>(null)
  const [openCount, setOpenCount] = useState(0)
  const [isRemovable, setIsRemovable] = useState(false)
  const emoji = useMemo(() => readEmoji(editingNote.body), [editingNote.body])

  const select = (value: string | undefined) => {
    applyEmoji(value)
    // Updating the note can block a few frames, so start the closing animation after it
    requestAnimationFrame(() => menuRef.current?.hidePopover())
  }

  return (
    <div className="emoji-picker ui inline dropdown">
      <button
        type="button"
        className="emoji-picker-button"
        aria-label="Emoji"
        disabled={isAccountReadOnly || isInTrash || isRevisionLocked}
        popoverTarget={menuId}
      >
        <span className={emoji ? 'text' : 'default text'}>{emoji ?? 'Emoji'}</span>
        <StreamlineIcon name="dropdown-chevron" className="small dropdown icon" />
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="emoji-picker-menu menu visible"
        onToggle={e => {
          if (e.newState !== 'open') return
          setOpenCount(count => count + 1)
          setIsRemovable(!!emoji)
        }}
      >
        {/* Updated on open only, to keep the content during the closing animation */}
        {openCount > 0 && <EmojiMenu key={openCount} onSelect={select} />}
        {isRemovable && (
          <button type="button" className="item" onClick={() => select(undefined)}>
            Remove emoji
          </button>
        )}
      </div>
    </div>
  )
}
