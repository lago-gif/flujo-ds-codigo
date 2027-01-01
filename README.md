# flujo-ds-codigo

Flujo de código a Figma: manda lo que hay en este repositorio y Figma lo refleja. Design system mínimo con React, Vite, TypeScript y Storybook.

- Las reglas de trabajo están en [AGENTS.md](AGENTS.md).
- Lo que falta por decidir está en [GAPS.md](GAPS.md).
- Storybook publicado: https://lago-gif.github.io/flujo-ds-codigo/

## Cómo se hace un cambio

1. Pides el cambio a Claude, por ejemplo: «Cambia el azul principal a #0369a1, también en Figma, y abre una PR».
2. Claude lo hace en una copia aparte y abre una PR, que es una propuesta de cambio. Lo publicado no se toca todavía.
3. GitHub comprueba la PR solo. No hay que pedírselo.
4. Ves el resultado en la PR. Si sale en rojo, pide a Claude: «La PR está en rojo. Mira qué falla y corrígelo».
5. Si te parece bien, dices «fusiona». El cambio entra en `main`, la versión buena, y Storybook se vuelve a publicar solo.

## Qué comprueba GitHub

Lo hace al abrir **cada** PR, no solo la primera, y otra vez cada vez que se le añade un cambio. Sin PR no se comprueba.

| Comprobación | Qué pregunta |
| --- | --- |
| `check` | ¿Dicen lo mismo los tokens, el contrato, el código y la lista de Figma? ¿Hay algún color escrito a mano? |
| `typecheck` | ¿Hay alguna pieza mal usada en el código, como una variante que no existe? |
| `build-storybook` | ¿Se puede construir Storybook sin errores? |

Van en ese orden y se paran en el primer fallo. El rojo avisa, pero hoy no impide fusionar.

## La lista de Figma

GitHub no puede mirar el archivo de Figma. Por eso la carpeta `figma/` guarda una lista escrita de lo que hay allí, como un inventario:

- `figma/variables.json`: las variables y su valor. Por ejemplo, `blue.600` vale `#0369a1`.
- `figma/components.json`: los componentes y sus propiedades. Por ejemplo, Button tiene las variantes `primary`, `secondary` y `ghost`.

**¿Quién la hace?** Claude: lee Figma y la escribe. No se edita a mano.

**¿Cuándo se actualiza?** Cada vez que cambia una variable o una propiedad en Figma. No es automático: si nadie lo pide, GitHub sigue comparando con la lista antigua y no avisa.

Como aquí manda el código, lo normal es pedir el cambio a Claude y que él actualice también Figma y la lista. Si alguien ha tocado Figma directamente, pide:

> Han cambiado algo en Figma. Lee el archivo y dime qué diferencias hay con el repositorio. No cambies nada hasta que te diga cuáles quiero conservar.

Las que quieras conservar se llevan al código con una PR. Las demás se corrigen en Figma.

## Para quien programa

Hace falta Node 22.

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala las dependencias (una vez) |
| `npm run tokens` | Genera `src/styles/tokens.css` desde `tokens/tokens.json`. El CSS no se edita a mano |
| `npm run storybook` | Abre Storybook en http://localhost:6006 |
| `npm run build-storybook` | Genera Storybook como web, en `storybook-static/` |
| `npm run check` | Comprueba que tokens, contrato, código y la lista de Figma (`figma/`) coinciden |
| `npm run typecheck` | Comprueba que el código no tiene errores de tipos |

Con Storybook abierto en el ordenador, Claude puede consultar los componentes en http://localhost:6006/mcp (MCP de Storybook).

Las comprobaciones de cada PR están en `.github/workflows/validar-pr.yml` y la publicación, en `.github/workflows/publicar-storybook.yml`.
