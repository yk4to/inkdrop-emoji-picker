import type { Environment, IInkdropPlugin } from '@inkdropapp/types'
import type { ComponentType } from 'react'

import { EmojiPicker } from './emoji-picker'
import { setEnv } from './env'

const LAYOUT = 'editor-meta'
const COMPONENT = 'EmojiPicker'

class EmojiPickerPlugin implements IInkdropPlugin {
  activate(env: Environment) {
    setEnv(env)
    env.components.registerClass(EmojiPicker as ComponentType, COMPONENT)
    env.layouts.insertComponentToLayoutBefore(LAYOUT, 'EditorMetaStatusPicker', COMPONENT)
  }

  deactivate(env: Environment) {
    env.layouts.removeComponentFromLayout(LAYOUT, COMPONENT)
    env.components.deleteClass(EmojiPicker as ComponentType, COMPONENT)
  }
}

export default new EmojiPickerPlugin()
