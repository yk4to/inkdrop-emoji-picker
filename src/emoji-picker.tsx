import data from '@emoji-mart/data'
import { Picker } from 'emoji-mart'
import type { Note } from 'inkdrop-model'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { getEnv } from './env'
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
  if (changes) {
    view.dispatch({ changes })
  } else {
    env.notifications.addError('Could not update the emoji', {
      detail: 'Please check the front matter of this note.',
      dismissable: true
    })
  }
}

// StreamlineIcon comes from Inkdrop's component registry; it is not created in render.
/* oxlint-disable react/static-components */
export function EmojiPicker(props: EditorMetaProps) {
  const { editingNote, isAccountReadOnly, isInTrash, isRevisionLocked } = props
  const StreamlineIcon = getEnv().components.getComponentClass('StreamlineIcon')!

  const popoverId = useId()
  const popoverRef = useRef<HTMLDivElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const emoji = useMemo(() => readEmoji(editingNote.body), [editingNote.body])

  const select = (value: string | undefined) => {
    popoverRef.current?.hidePopover()
    applyEmoji(value)
  }

  useEffect(() => {
    const container = pickerRef.current
    if (!isOpen || !container) return

    // After a plugin reload the element stays registered with the first class
    const PickerElement = (customElements.get('em-emoji-picker') ?? Picker) as typeof Picker
    const picker = new PickerElement({
      data,
      locale: 'en',
      autoFocus: true,
      previewPosition: 'none',
      theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light',
      onEmojiSelect: ({ native }: { native: string }) => select(native)
    }) as unknown as HTMLElement
    container.append(picker)
    return () => picker.remove()
  }, [isOpen])

  useEffect(() => {
    const popover = popoverRef.current
    // Capture, because the search box swallows Escape
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.isComposing) popover?.hidePopover()
    }
    // Keep the app's key bindings from reacting to keys pressed in the picker
    const stop = (e: KeyboardEvent) => e.stopPropagation()
    popover?.addEventListener('keydown', closeOnEscape, true)
    popover?.addEventListener('keydown', stop)
    return () => {
      popover?.removeEventListener('keydown', closeOnEscape, true)
      popover?.removeEventListener('keydown', stop)
    }
  }, [])

  return (
    <div className="emoji-picker">
      <button
        type="button"
        className="emoji-picker-button ui dropdown"
        aria-label="Emoji"
        disabled={isAccountReadOnly || isInTrash || isRevisionLocked}
        popoverTarget={popoverId}
      >
        <span className={emoji ? 'text' : 'default text'}>{emoji ?? 'Emoji'}</span>
        <StreamlineIcon name="dropdown-chevron" className="small dropdown icon" />
      </button>
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="emoji-picker-popover"
        onToggle={e => setIsOpen(e.newState === 'open')}
      >
        <div ref={pickerRef} />
        {emoji && (
          <button type="button" className="ui button" onClick={() => select(undefined)}>
            Remove emoji
          </button>
        )}
      </div>
    </div>
  )
}
