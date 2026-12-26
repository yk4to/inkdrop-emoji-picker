# Inkdrop Emoji Picker Plugin

> Inkdrop plugin to show graphical emoji picker

![version](https://inkdrop-plugin-badge.vercel.app/api/version/emoji-picker) ![downloads](https://inkdrop-plugin-badge.vercel.app/api/downloads/emoji-picker) ![license](https://img.shields.io/github/license/yk4to/inkdrop-emoji-picker?style=plastic)

<img src="media/ss.png" alt="Emoji picker" width="488">

This plugin adds an emoji picker next to the status of a note. The emoji you pick is saved in the front matter:

```yaml
---
emoji: 👍
---
```

Only the `emoji` line is edited, so the rest of the front matter stays as you wrote it.

To show the emoji in the note list, use it with [thumbnail-list](https://github.com/yk4to/inkdrop-thumbnail-list) and turn on its `Show Emoji` setting.

## Install

```shell
ipm install emoji-picker
```

Requires Inkdrop v6.5.0 or later.

## Settings

Preferences -> Plugins -> emoji-picker -> Settings

| Title     | Default | Description                                                                                        |
| --------- | ------- | -------------------------------------------------------------------------------------------------- |
| Skin Tone | `none`  | Skin tone of the emojis in the picker: `light`, `medium-light`, `medium`, `medium-dark` or `dark`. |

## Changelog

### 1.0.1

- Keep working when Inkdrop turns off Node.js in its windows

### 1.0.0

- Support Inkdrop v6 and require v6.5.0 or later
- Rebuild the picker with [frimousse](https://github.com/liveblocks/frimousse) to match the look of Inkdrop and your theme
- Add newer emojis, up to Emoji 18 where your system supports them
- Add a button to remove the emoji
- Keep comments and formatting in the front matter, and allow undoing the change
- Disable the picker for notes that can't be edited
- Fix an error when `emoji` is not a valid emoji
- Move the skin tone selector to the settings, and remove the category tabs

### 0.2.2

- Add missing dependency

### 0.2.1

- Remove unneeded left in the LESS file

### 0.2.0

- Upgrade `emoji-mart` to 5.x

### 0.1.0 - First Release
