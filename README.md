# flujo-ds-codigo

Flujo de código a Figma. Design system mínimo con React, Vite, TypeScript y Storybook.

Las reglas de trabajo están en [AGENTS.md](AGENTS.md).

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala las dependencias (una vez) |
| `npm run tokens` | Genera `src/styles/tokens.css` desde `tokens/tokens.json`. El CSS no se edita a mano |
| `npm run storybook` | Abre Storybook en http://localhost:6006 |
| `npm run build-storybook` | Genera Storybook como web, en `storybook-static/` |
| `npm run typecheck` | Comprueba que el código no tiene errores de tipos |
