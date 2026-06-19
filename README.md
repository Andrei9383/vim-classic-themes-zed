# Delek

A faithful Zed port of Vim's classic `delek` light colorscheme.

The palette is based on the current upstream Vim/Neovim `runtime/colors/delek.vim` GUI colors. The theme intentionally ships only a light variant because upstream `delek.vim` sets `background=light`.

## Install Locally

In Zed, run `zed: install dev extension` from the command palette and select this repository.

Then set the theme in Zed settings:

```json
{
  "theme": {
    "mode": "light",
    "light": "Delek"
  }
}
```

## Validate

```bash
npm install
npm test
```

## Attribution

Original Vim colorscheme by David Schweikert. This repository ports the palette and highlight intent to Zed's theme schema.
