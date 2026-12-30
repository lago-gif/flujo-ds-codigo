// npm run tokens: lee tokens/tokens.json y genera src/styles/tokens.css
import { mkdirSync, writeFileSync } from "node:fs";
import { OUTPUT, SOURCE, readTokens } from "./tokens.mjs";

try {
  const { source, synced, css, values } = readTokens();
  if (synced !== source) {
    writeFileSync(SOURCE, synced);
    console.log(`${SOURCE}: "components" recalculado a partir de "hex"`);
  }
  mkdirSync("src/styles", { recursive: true });
  writeFileSync(OUTPUT, css);
  console.log(`${OUTPUT}: ${values.size} tokens`);
} catch (error) {
  console.error(`No se ha generado ${OUTPUT}. ${error.message}`);
  process.exit(1);
}
