// Lee tokens/tokens.json. Lo usan npm run tokens (para generar el CSS) y npm run check (para validarlo).
import { readFileSync } from "node:fs";

export const SOURCE = "tokens/tokens.json";
export const OUTPUT = "src/styles/tokens.css";
// Cada capa solo puede apuntar a la anterior. La primera guarda los valores.
const PREVIOUS_LAYER = { primitive: null, semantic: "primitive", component: "semantic" };

export const cssName = (path) => "--" + path.replaceAll(".", "-");

// Convierte el árbol en una lista: "component.button.radius" -> { value, type }
function flatten(node, path = [], inheritedType, out = new Map()) {
  const type = node.$type ?? inheritedType;
  if ("$value" in node) {
    out.set(path.join("."), { value: node.$value, type });
    return out;
  }
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith("$")) flatten(child, [...path, key], type, out);
  }
  return out;
}

function toCss(path, { value, type }, tokens) {
  const layer = path.split(".")[0];
  if (!(layer in PREVIOUS_LAYER)) throw new Error(`${path}: la capa "${layer}" no existe`);
  const previous = PREVIOUS_LAYER[layer];
  const alias = typeof value === "string" ? /^\{(.+)\}$/.exec(value)?.[1] : undefined;

  if (previous) {
    if (!alias) throw new Error(`${path} debe apuntar a un token de ${previous}, no llevar un valor propio`);
    if (!tokens.has(alias)) throw new Error(`${path} apunta a un token que no existe: ${alias}`);
    if (!alias.startsWith(previous + ".")) throw new Error(`${path} debe apuntar a ${previous}, y apunta a ${alias}`);
    if (tokens.get(alias).type !== type) throw new Error(`${path} es ${type}, pero ${alias} es ${tokens.get(alias).type}`);
    return `var(${cssName(alias)})`;
  }

  if (type === "color") {
    if (value?.colorSpace !== "srgb" || !/^#[0-9a-f]{6}$/i.test(value.hex ?? "")) {
      throw new Error(`${path} necesita un color srgb con "hex" de 6 cifras, por ejemplo #1d4ed8`);
    }
    return value.hex.toLowerCase();
  }
  if (type === "dimension") {
    if (typeof value?.value !== "number" || !["px", "rem"].includes(value.unit)) {
      throw new Error(`${path} necesita un número y una unidad, px o rem`);
    }
    return `${value.value}${value.unit}`;
  }
  throw new Error(`${path} tiene un tipo que no se admite: ${type}`);
}

// DTCG pide el color en "components" (rojo, verde y azul, de 0 a 1). Una persona edita
// solo "hex", y aquí se recalcula "components" para que digan siempre lo mismo.
function syncComponents(source) {
  return source.replace(
    /"components": \[[^\]]*\], "hex": "#([0-9a-f]{6})"/gi,
    (_, hex) => {
      const rgb = hex.match(/../g).map((pair) => Number((parseInt(pair, 16) / 255).toFixed(4)));
      return `"components": [${rgb.join(", ")}], "hex": "#${hex}"`;
    },
  );
}

// Devuelve lo que hay en tokens.json y cómo debería quedar cada archivo
export function readTokens() {
  const source = readFileSync(SOURCE, "utf8");
  const tokens = flatten(JSON.parse(source));
  const lines = [...tokens].map(([path, token]) => `  ${cssName(path)}: ${toCss(path, token, tokens)};`);
  return {
    source,
    synced: syncComponents(source),
    css: `/* Generado por npm run tokens. No editar a mano. */\n:root {\n${lines.join("\n")}\n}\n`,
    // Mismo formato que figma/variables.json: el alias tal cual, o el valor (#1d4ed8, 8px)
    values: new Map(
      [...tokens].map(([path, token]) => [
        path,
        typeof token.value === "string" ? token.value : toCss(path, token, tokens),
      ]),
    ),
  };
}
