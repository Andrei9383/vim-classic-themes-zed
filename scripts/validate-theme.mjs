import { readdir, readFile } from "node:fs/promises";
import Ajv from "ajv";

const themesDir = "themes";
const manifestPath = "extension.toml";
const packagePath = "package.json";
const expectedThemeFiles = [
  "blue.json",
  "darkblue.json",
  "default.json",
  "delek.json",
  "desert.json",
  "elflord.json",
  "evening.json",
  "habamax.json",
  "industry.json",
  "koehler.json",
  "lunaperche.json",
  "morning.json",
  "murphy.json",
  "pablo.json",
  "peachpuff.json",
  "quiet.json",
  "retrobox.json",
  "ron.json",
  "shine.json",
  "slate.json",
  "sorbet.json",
  "torte.json",
  "wildcharm.json",
  "zaibatsu.json",
  "zellner.json"
];

const themeChecks = {
  Delek: validateDelek,
  Zellner: validateZellner
};

const delekPalette = [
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

const delekTerminalAnsi = [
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

const zellnerPalette = [
  "#000000",
  "#ffffff",
  "#ff0000",
  "#ff00ff",
  "#0000ff",
  "#a52a2a",
  "#a020f0",
  "#a9a9a9",
  "#e5e5e5",
  "#eeeeee",
  "#d3d3d3",
  "#dadada",
  "#ffff00",
  "#ff00ff"
];

const zellnerTerminalAnsi = [
  ["terminal.ansi.black", "#ffffff"],
  ["terminal.ansi.red", "#a52a2a"],
  ["terminal.ansi.green", "#ff00ff"],
  ["terminal.ansi.yellow", "#a020f0"],
  ["terminal.ansi.blue", "#0000ff"],
  ["terminal.ansi.magenta", "#0000ff"],
  ["terminal.ansi.cyan", "#ff00ff"],
  ["terminal.ansi.white", "#a9a9a9"],
  ["terminal.ansi.bright_black", "#ff0000"],
  ["terminal.ansi.bright_red", "#a52a2a"],
  ["terminal.ansi.bright_green", "#ff00ff"],
  ["terminal.ansi.bright_yellow", "#a020f0"],
  ["terminal.ansi.bright_blue", "#0000ff"],
  ["terminal.ansi.bright_magenta", "#0000ff"],
  ["terminal.ansi.bright_cyan", "#ff00ff"],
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

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function buildSchemaValidator() {
  const response = await fetch("https://zed.dev/schema/themes/v0.2.0.json");
  assert(response.ok, `failed to download Zed theme schema: ${response.status}`);

  const schema = await response.json();
  const ajv = new Ajv({ allErrors: true, strict: false });
  return ajv.compile(schema);
}

async function validateManifest() {
  const manifest = await readFile(manifestPath, "utf8");
  assertIncludes(manifest, 'id = "vim-classic-themes"', manifestPath);
  assertIncludes(manifest, 'name = "Vim Classic Themes"', manifestPath);
  assertIncludes(manifest, 'version = "0.0.1"', manifestPath);
  assertIncludes(manifest, "schema_version = 1", manifestPath);
  assertIncludes(manifest, 'authors = ["Andrei Stan <andreistan275@gmail.com>"]', manifestPath);
  assert(!manifest.includes("repository ="), "extension.toml must omit repository until a real remote exists");
}

async function validatePackage() {
  const packageJson = await readJson(packagePath);
  assert(packageJson.name === "vim-classic-themes", "package.json name must be vim-classic-themes");
}

async function validateThemeFiles(schemaValidate) {
  const actualThemeFiles = (await readdir(themesDir)).filter((file) => file.endsWith(".json")).sort();
  assert(
    JSON.stringify(actualThemeFiles) === JSON.stringify(expectedThemeFiles),
    `themes directory must contain ${expectedThemeFiles.join(", ")}`
  );

  for (const file of actualThemeFiles) {
    const path = `${themesDir}/${file}`;
    const rawTheme = await readFile(path, "utf8");
    const themeFamily = JSON.parse(rawTheme);
    const valid = schemaValidate(themeFamily);

    assert(
      valid,
      `${path} schema validation failed: ${(schemaValidate.errors ?? [{ instancePath: "/", message: "unknown validation error" }])
        .map((error) => `${error.instancePath || "/"} ${error.message}`)
        .join("\n")}`
    );

    const [theme] = themeFamily.themes;
    const checkTheme = themeChecks[theme?.name] ?? validateGeneratedTheme;
    checkTheme(path, rawTheme, themeFamily);
  }
}

function validateSingleLightTheme(path, themeFamily, expectedFamilyName, expectedThemeName) {
  assert(themeFamily.name === expectedFamilyName, `${path} family name must be ${expectedFamilyName}`);
  assert(Array.isArray(themeFamily.themes), `${path} themes must be an array`);
  assert(themeFamily.themes.length === 1, `${path} must contain exactly one theme`);

  const [theme] = themeFamily.themes;
  assert(theme.name === expectedThemeName, `${path} theme name must be ${expectedThemeName}`);
  assert(theme.appearance === "light", `${expectedThemeName} must be a light theme`);
  return theme;
}

function validatePlayerCursors(path, theme, expectedCursor = null) {
  assert(Array.isArray(theme.style.players), `${path} players must be defined for Zed cursor colors`);
  for (const player of theme.style.players) {
    if (expectedCursor) {
      assert(player.cursor === expectedCursor, `${path} player cursors must match ${expectedCursor}`);
    } else {
      assert(/^#[0-9a-f]{6}$/i.test(player.cursor), `${path} player cursors must be hex colors`);
    }
  }
}

function validatePalette(path, rawTheme, palette) {
  for (const color of palette) {
    assertIncludes(rawTheme, color, path);
  }
}

function validateTerminalAnsi(path, theme, terminalAnsi) {
  for (const [key, value] of terminalAnsi) {
    assert(theme.style[key] === value, `${path} ${key} must be ${value}`);
  }
}

function validateGeneratedTheme(path, rawTheme, themeFamily) {
  assert(themeFamily.author.includes("ported to Zed by Andrei Stan"), `${path} author must include port maintainer`);

  const [theme] = themeFamily.themes;
  assert(themeFamily.name === theme.name, `${path} family name must match theme name`);
  assert(["dark", "light"].includes(theme.appearance), `${path} appearance must be light or dark`);
  assert(/^#[0-9a-f]{6}$/i.test(theme.style["editor.background"]), `${path} editor background must be a hex color`);
  assert(/^#[0-9a-f]{6}$/i.test(theme.style["editor.foreground"]), `${path} editor foreground must be a hex color`);
  assert(/^#[0-9a-f]{6}$/i.test(theme.style.syntax.comment.color), `${path} comment syntax must be a hex color`);
  assert(/^#[0-9a-f]{6}$/i.test(theme.style.syntax.keyword.color), `${path} keyword syntax must be a hex color`);
  assert(rawTheme.includes(theme.style.syntax.comment.color), `${path} must include the comment source color`);

  validatePlayerCursors(path, theme);

  for (const [key] of delekTerminalAnsi) {
    assert(/^#[0-9a-f]{6}$/i.test(theme.style[key]), `${path} ${key} must be a hex color`);
  }
}

function validateDelek(path, rawTheme, themeFamily) {
  assert(themeFamily.author.includes("David Schweikert"), `${path} author must credit David Schweikert`);
  assert(themeFamily.author.includes("Andrei Stan"), `${path} author must include port maintainer`);

  const theme = validateSingleLightTheme(path, themeFamily, "Delek", "Delek");
  assert(theme.style["editor.background"] === "#ffffff", "Delek editor background must match Vim Normal guibg");
  assert(theme.style["editor.foreground"] === "#000000", "Delek editor foreground must match Vim Normal guifg");
  assert(theme.style.syntax.comment.color === "#ee0000", "Delek comment color must match Vim Comment");
  assert(theme.style.syntax.keyword.color === "#0000ff", "Delek keyword color must match Vim Statement");
  assert(theme.style.syntax.keyword.font_weight === 700, "Delek keyword syntax must preserve Vim bold Statement");
  assert(theme.style.syntax.type.color === "#0000ff", "Delek type color must match Vim Type");
  assert(theme.style.syntax.type.font_weight === 700, "Delek type syntax must preserve Vim bold Type");

  validatePlayerCursors(path, theme, "#000000");
  validatePalette(path, rawTheme, delekPalette);
  validateTerminalAnsi(path, theme, delekTerminalAnsi);
}

function validateZellner(path, rawTheme, themeFamily) {
  assert(themeFamily.author.includes("Ron Aaron"), `${path} author must credit Ron Aaron`);
  assert(themeFamily.author.includes("Andrei Stan"), `${path} author must include port maintainer`);

  const theme = validateSingleLightTheme(path, themeFamily, "Zellner", "Zellner");
  assert(theme.style["editor.background"] === "#ffffff", "Zellner editor background must match Vim Normal guibg");
  assert(theme.style["editor.foreground"] === "#000000", "Zellner editor foreground must match Vim Normal guifg");
  assert(theme.style["editor.line_number"] === "#a52a2a", "Zellner line numbers must match Vim LineNr");
  assert(theme.style["editor.active_line.background"] === "#e5e5e5", "Zellner active line must match Vim CursorLine");
  assert(theme.style["search.match_background"] === "#a020f0", "Zellner search must match Vim Search");
  assert(theme.style.syntax.comment.color === "#ff0000", "Zellner comment color must match Vim Comment");
  assert(theme.style.syntax.constant.color === "#ff00ff", "Zellner constant color must match Vim Constant");
  assert(theme.style.syntax.string.color === "#ff00ff", "Zellner string color must match Vim Constant");
  assert(theme.style.syntax.keyword.color === "#a52a2a", "Zellner keyword color must match Vim Statement");
  assert(theme.style.syntax.function.color === "#0000ff", "Zellner function color must match Vim Identifier");
  assert(theme.style.syntax.type.color === "#0000ff", "Zellner type color must match Vim Type");
  assert(theme.style.syntax.preproc.color === "#a020f0", "Zellner preproc color must match Vim PreProc");

  validatePlayerCursors(path, theme, "#000000");
  validatePalette(path, rawTheme, zellnerPalette);
  validateTerminalAnsi(path, theme, zellnerTerminalAnsi);
}

await validateManifest();
await validatePackage();
await validateThemeFiles(await buildSchemaValidator());

console.log("Vim Classic Themes validation passed");
