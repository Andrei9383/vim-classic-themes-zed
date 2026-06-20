# Vim Classic Themes

Faithful Zed ports of classic Vim light colorschemes.

This extension currently includes:

- `Delek`, based on Vim/Neovim `runtime/colors/delek.vim`
- `Zellner`, based on Vim/Neovim `runtime/colors/zellner.vim`

Both themes intentionally ship only light variants because their upstream Vim colorschemes set `background=light`.

## Install Locally

In Zed, run `zed: install dev extension` from the command palette and select this repository.

Then set either theme in Zed settings:

```json
{
  "theme": {
    "mode": "light",
    "light": "Delek"
  }
}
```

```json
{
  "theme": {
    "mode": "light",
    "light": "Zellner"
  }
}
```

## Validate

```bash
npm install
npm test
```

## Attribution

Original Vim `delek` colorscheme by David Schweikert.

Original Vim `zellner` colorscheme by Ron Aaron.

This repository ports the palettes and highlight intent to Zed's theme schema.
