import { readFile } from "node:fs/promises";
import Ajv from "ajv";

const themePath = "themes/delek.json";
const manifestPath = "extension.toml";
const requiredPalette = [
  "#000000",
  "#ffffff",
  "#ee0000",
  "#00cd00",
  "#008b8b",
  "#0000ff",
  "#cd00cd",
  "#ff1493",
  "#a52a2a",
  "#bcbcbc",
  "#e4e4e4",
  "#add8e6",
  "#00008b",
  "#d0d0d0",
  "#ff0000"
];

const terminalAnsi = [
  ["terminal.ansi.black", "#ffffff"],
  ["terminal.ansi.red", "#0000ff"],
  ["terminal.ansi.green", "#00cd00"],
  ["terminal.ansi.yellow", "#cd00cd"],
  ["terminal.ansi.blue", "#008b8b"],
  ["terminal.ansi.magenta", "#0000ff"],
  ["terminal.ansi.cyan", "#ff1493"],
  ["terminal.ansi.white", "#bcbcbc"],
  ["terminal.ansi.bright_black", "#ee0000"],
  ["terminal.ansi.bright_red", "#0000ff"],
  ["terminal.ansi.bright_green", "#00cd00"],
  ["terminal.ansi.bright_yellow", "#cd00cd"],
  ["terminal.ansi.bright_blue", "#008b8b"],
  ["terminal.ansi.bright_magenta", "#0000ff"],
  ["terminal.ansi.bright_cyan", "#ff1493"],
  ["terminal.ansi.bright_white", "#000000"]
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertIncludes(haystack, needle, label) {
  assert(haystack.includes(needle), `${label} missing ${needle}`);
}

async function validateSchema(themeFamily) {
  const response = await fetch("https://zed.dev/schema/themes/v0.2.0.json");
  assert(response.ok, `failed to download Zed theme schema: ${response.status}`);

  const schema = await response.json();
  const ajv = new Ajv({ allErrors: true, strict: false });
  const validate = ajv.compile(schema);
  const valid = validate(themeFamily);

  assert(
    valid,
    `theme schema validation failed: ${ajv.errorsText(validate.errors, { separator: "\n" })}`
  );
}

async function validateManifest() {
  const manifest = await readFile(manifestPath, "utf8");
  assertIncludes(manifest, 'id = "delek-theme"', manifestPath);
  assertIncludes(manifest, 'name = "Delek"', manifestPath);
  assertIncludes(manifest, 'version = "0.0.1"', manifestPath);
  assertIncludes(manifest, "schema_version = 1", manifestPath);
  assertIncludes(manifest, 'authors = ["Andrei Stan <andreistan275@gmail.com>"]', manifestPath);
  assert(!manifest.includes("repository ="), "extension.toml must omit repository until a real remote exists");
}

async function validateTheme() {
  const rawTheme = await readFile(themePath, "utf8");
  const themeFamily = JSON.parse(rawTheme);

  await validateSchema(themeFamily);

  assert(themeFamily.name === "Delek", "theme family name must be Delek");
  assert(themeFamily.author.includes("David Schweikert"), "theme author must credit David Schweikert");
  assert(themeFamily.author.includes("Andrei Stan"), "theme author must include port maintainer");
  assert(Array.isArray(themeFamily.themes), "themes must be an array");
  assert(themeFamily.themes.length === 1, "delek port must contain exactly one theme");

  const [theme] = themeFamily.themes;
  assert(theme.name === "Delek", "theme name must be Delek");
  assert(theme.appearance === "light", "delek must be a light theme");
  assert(theme.style["editor.background"] === "#ffffff", "editor background must match Vim Normal guibg");
  assert(theme.style["editor.foreground"] === "#000000", "editor foreground must match Vim Normal guifg");
  assert(theme.style.syntax.comment.color === "#ee0000", "comment color must match Vim Comment");
  assert(theme.style.syntax.keyword.color === "#0000ff", "keyword color must match Vim Statement");
  assert(theme.style.syntax.keyword.font_weight === 700, "keyword syntax must preserve Vim bold Statement");
  assert(theme.style.syntax.type.color === "#0000ff", "type color must match Vim Type");
  assert(theme.style.syntax.type.font_weight === 700, "type syntax must preserve Vim bold Type");
  assert(Array.isArray(theme.style.players), "players must be defined for Zed cursor colors");
  assert(
    theme.style.players.every((player) => player.cursor === "#000000"),
    "player cursors must match Vim Cursor guibg #000000"
  );

  for (const color of requiredPalette) {
    assertIncludes(rawTheme, color, themePath);
  }

  for (const [key, value] of terminalAnsi) {
    assert(theme.style[key] === value, `${key} must be ${value}`);
  }
}

await validateManifest();
await validateTheme();

console.log("Delek Zed theme validation passed");
