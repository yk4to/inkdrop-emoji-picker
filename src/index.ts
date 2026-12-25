import type { Environment, IInkdropPlugin } from '@inkdropapp/types'
import type { ComponentType } from 'react'

import { getSupportedEmojis } from './emoji-data'
import { EmojiDropdown } from './emoji-dropdown'
import { setEnv } from './env'

const LAYOUT = 'editor-meta'
const COMPONENT = 'EmojiPicker'

class EmojiPickerPlugin implements IInkdropPlugin {
  activate(env: Environment) {
    setEnv(env)
    // Slow the first time, and would make the first opening animation stutter
    requestIdleCallback(() => getSupportedEmojis())
    env.components.registerClass(EmojiDropdown as ComponentType, COMPONENT)
    env.layouts.insertComponentToLayoutBefore(LAYOUT, 'EditorMetaStatusPicker', COMPONENT)
  }

  deactivate(env: Environment) {
    env.layouts.removeComponentFromLayout(LAYOUT, COMPONENT)
    env.components.deleteClass(EmojiDropdown as ComponentType, COMPONENT)
  }
}

export default new EmojiPickerPlugin()
