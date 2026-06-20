# Vim Classic Themes

Faithful Zed ports of classic Vim light colorschemes.

This extension currently includes:

- `Blue`
- `Darkblue`
- `Default`
- `Delek`
- `Desert`
- `Elflord`
- `Evening`
- `Habamax`
- `Industry`
- `Koehler`
- `Lunaperche`
- `Morning`
- `Murphy`
- `Pablo`
- `Peachpuff`
- `Quiet`
- `Retrobox`
- `Ron`
- `Shine`
- `Slate`
- `Sorbet`
- `Torte`
- `Wildcharm`
- `Zaibatsu`
- `Zellner`

Each theme is based on the matching Vim runtime colorscheme from `runtime/colors/*.vim`.

## Install Locally

In Zed, run `zed: install dev extension` from the command palette and select this repository.

Then set any listed theme in Zed settings:

```json
{
  "theme": {
    "mode": "light",
    "light": "Zellner"
  }
}
```

```json
{
  "theme": {
    "mode": "dark",
    "dark": "Torte"
  }
}
```

## Validate

```bash
npm install
npm test
```

## Attribution

Original Vim colorscheme authors are credited in each theme file where known. This repository ports the palettes and highlight intent to Zed's theme schema.
