// npm run check: falla si tokens, contrato, código y la lista de Figma no dicen lo mismo.
// Manda GitHub (tokens/ y contracts/). La lista de Figma son los dos archivos de figma/.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { OUTPUT, SOURCE, cssName, readTokens } from "./tokens.mjs";

const problems = [];
const fail = (title, detail, fix) => problems.push({ title, detail, fix });

const read = (file) => readFileSync(file, "utf8");
const readJson = (file) => {
  try {
    return JSON.parse(read(file));
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
};
const list = (values) => values.join(", ");
const sameValues = (a, b) => list([...a].sort()) === list([...b].sort());

const FIX_FIGMA = "manda GitHub. Pide a Claude que corrija Figma y actualice la lista";
const FIX_CODE = "manda el contrato. Corrige el código, o decide en una PR cambiar el contrato";

// 1. tokens.css está al día
function checkGeneratedCss({ source, synced, css }) {
  const current = existsSync(OUTPUT) ? read(OUTPUT) : "";
  if (current === css && synced === source) return;
  const changed = css.split("\n").filter((line) => !current.includes(line));
  const detail = changed.length
    ? [`Falta en ${OUTPUT}:`, ...changed.map((line) => line.trim())]
    : [`${SOURCE} o ${OUTPUT} no están como los deja npm run tokens`];
  fail("tokens.css no está al día", detail, "ejecuta npm run tokens");
}

// 2. Ni colores a mano ni variables que no existen, en todo src/ menos el CSS generado
const NAMED_COLORS =
  "aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|dark(?:blue|cyan|goldenrod|gr[ae]y|green|khaki|magenta|olivegreen|orange|orchid|red|salmon|seagreen|slateblue|slategr[ae]y|turquoise|violet)|deeppink|deepskyblue|dimgr[ae]y|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gr[ae]y|green|greenyellow|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|light(?:blue|coral|cyan|goldenrodyellow|gr[ae]y|green|pink|salmon|seagreen|skyblue|slategr[ae]y|steelblue|yellow)|lime|limegreen|linen|magenta|maroon|medium(?:aquamarine|blue|orchid|purple|seagreen|slateblue|springgreen|turquoise|violetred)|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|pale(?:goldenrod|green|turquoise|violetred)|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategr[ae]y|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen";
const COLOR_CODE = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)?/gi;
// Los nombres (white, red…) solo cuentan como valor de una propiedad de color, no en un texto
const COLOR_PROPERTY =
  /(?<![\w-])(?:--[\w-]+|color|background(?:-?color|-?image)?|border(?:-?[a-z]+)*|outline(?:-?color)?|(?:box|text)-?shadow|fill|stroke|[a-z]+-?color)\s*[:=]\s*(["'`{][^"'`]*["'`]?[^"'`,;}]*|[^;}"'`]+)/gi;
const NAMED = new RegExp(`(?<![\\w-])(?:${NAMED_COLORS})(?![\\w-])`, "gi");

function checkStyles({ values }) {
  const variables = new Set([...values.keys()].map(cssName));
  const files = readdirSync("src", { recursive: true })
    .map((file) => `src/${file.replaceAll("\\", "/")}`)
    .filter((file) => /\.(css|tsx?|jsx?)$/.test(file) && file !== OUTPUT);

  for (const file of files) {
    // Vacía los comentarios sin mover las líneas
    const code = read(file).replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));
    code.split("\n").forEach((line, index) => {
      const where = `${file}, línea ${index + 1}`;
      const text = line.trim();
      const colors = [...line.matchAll(COLOR_CODE)].map(([hit]) => hit);
      for (const [, value] of line.matchAll(COLOR_PROPERTY)) {
        colors.push(...[...value.matchAll(NAMED)].map(([hit]) => hit));
      }
      for (const color of colors) {
        fail(`Color escrito a mano: ${color}`, [where, text], "usa un token. Si falta, apúntalo en GAPS.md");
      }
      for (const [, name] of line.matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (!variables.has(name)) {
          fail(`Variable que no existe: ${name}`, [where, text], "usa un token que exista. Si falta, apúntalo en GAPS.md");
        }
      }
    });
  }
}

// 3. Las props coinciden en contrato, código y lista de Figma

// Lee las props de "export interface ButtonProps { … }" y sus valores por defecto de "function Button({ … })"
function propsInCode(name, code) {
  const clean = code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  const body = new RegExp(`interface ${name}Props\\b[^{]*\\{([\\s\\S]*?)^\\}`, "m").exec(clean)?.[1];
  const args = new RegExp(`function ${name}\\(\\{([^}]*)\\}`).exec(clean)?.[1];
  if (body === undefined || args === undefined) return null;
  const props = {};
  for (const [, prop, optional, type] of body.matchAll(/^\s*(\w+)(\?)?:\s*([^;]+);/gm)) {
    const values = type.trim() === "boolean" ? ["false", "true"] : [...type.matchAll(/"([^"]*)"/g)].map((match) => match[1]);
    const fallback = new RegExp(`\\b${prop}\\s*=\\s*"?([^",]+)"?`).exec(args)?.[1].trim();
    props[prop] = { values, default: fallback, required: !optional };
  }
  return props;
}

function compareProps(name, contract, other, place, fix) {
  for (const prop of new Set([...Object.keys(contract), ...Object.keys(other)])) {
    const title = `${name}: la propiedad "${prop}" no coincide entre el contrato y ${place === "Figma" ? "Figma" : "el código"}`;
    const expected = contract[prop];
    const found = other[prop];
    if (!expected || !found) {
      fail(title, [`Contrato: ${expected ? "existe" : "no existe"}`, `${place}: ${found ? "existe" : "no existe"}`], fix);
      continue;
    }
    const values = (expected.values ?? []).map(String);
    const foundValues = (found.values ?? []).map(String);
    if (!sameValues(values, foundValues)) {
      fail(title, [`Contrato: ${list(values) || "texto libre"}`, `${place}: ${list(foundValues) || "texto libre"}`], fix);
    }
    if (values.length && String(expected.default) !== String(found.default)) {
      fail(title, [`Contrato, valor por defecto: ${expected.default}`, `${place}, valor por defecto: ${found.default}`], fix);
    }
    if ("required" in found && Boolean(expected.required) !== found.required) {
      const say = (required) => (required ? "obligatoria" : "opcional");
      fail(title, [`Contrato: ${say(expected.required)}`, `${place}: ${say(found.required)}`], fix);
    }
  }
}

function checkProps({ values }) {
  const figma = readJson("figma/components.json");
  const contracts = readdirSync("contracts")
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ path: `contracts/${file}`, ...readJson(`contracts/${file}`) }));

  for (const { path, name, file, props, tokens } of contracts) {
    for (const token of tokens) {
      if (!values.has(token)) fail(`${name}: el contrato usa un token que no existe`, [path, token], "corrige el contrato");
    }

    const code = existsSync(file) ? propsInCode(name, read(file)) : null;
    if (code) compareProps(name, props, code, "Código", FIX_CODE);
    else fail(`${name}: no encuentro sus propiedades en el código`, [`Busco ${name}Props y ${name} en ${file}`], FIX_CODE);

    if (figma[name]) compareProps(name, props, figma[name].props, "Figma", FIX_FIGMA);
    else fail(`${name}: no está en la lista de Figma`, ["figma/components.json"], FIX_FIGMA);
  }

  for (const name of Object.keys(figma)) {
    if (!contracts.some((contract) => contract.name === name)) {
      fail(`${name}: está en Figma, pero no tiene contrato`, ["figma/components.json"], FIX_FIGMA);
    }
  }
  for (const file of readdirSync("src/components")) {
    const path = `src/components/${file}`;
    if (/(?<!\.stories)\.tsx$/.test(file) && !contracts.some((contract) => contract.file === path)) {
      fail("Componente sin contrato", [path], "crea su contrato en contracts/. Lo aprueba una persona");
    }
  }
}

// 4. Los tokens valen lo mismo en GitHub y en la lista de Figma
function checkVariables({ values }) {
  const figma = readJson("figma/variables.json");
  for (const token of new Set([...values.keys(), ...Object.keys(figma)])) {
    const inFigma = figma[token];
    // En un color, #1D4ED8 y #1d4ed8 son lo mismo
    if (values.get(token)?.toLowerCase() === inFigma?.toLowerCase()) continue;
    fail(
      `El token ${token} no vale lo mismo en GitHub y en Figma`,
      [`GitHub: ${values.get(token) ?? "no existe"}`, `Figma:  ${inFigma ?? "no existe"}`],
      FIX_FIGMA,
    );
  }
}

try {
  const tokens = readTokens();
  checkGeneratedCss(tokens);
  checkStyles(tokens);
  checkProps(tokens);
  checkVariables(tokens);
} catch (error) {
  fail("No se ha podido terminar la comprobación", [error.message], "corrige ese archivo y vuelve a ejecutar npm run check");
}

for (const { title, detail, fix } of problems) {
  console.error(`✗ ${title}\n${detail.map((line) => `    ${line}`).join("\n")}\n    Qué hacer: ${fix}\n`);
  // En GitHub, además, saca el mensaje como aviso en el resumen de la ejecución
  if (process.env.GITHUB_ACTIONS) {
    const message = [title, ...detail, `Qué hacer: ${fix}`].join("\n");
    console.log(`::error::${message.replaceAll("%", "%25").replaceAll("\n", "%0A")}`);
  }
}
if (problems.length) {
  console.error(problems.length === 1 ? "1 problema" : `${problems.length} problemas`);
  process.exit(1);
}
console.log("✓ Tokens, contrato, código y lista de Figma coinciden");
