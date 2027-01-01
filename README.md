# flujo-ds-codigo

Flujo de código a Figma: manda lo que hay en este repositorio y Figma lo refleja. Design system mínimo con React, Vite, TypeScript y Storybook.

- Las reglas de trabajo están en [AGENTS.md](AGENTS.md).
- Lo que falta por decidir está en [GAPS.md](GAPS.md).
- Storybook publicado: https://lago-gif.github.io/flujo-ds-codigo/

## Qué carpetas leer

Si diseñas, solo necesitas dos. Aquí se decide todo lo demás:

| Carpeta | Qué encuentras |
| --- | --- |
| [`tokens/`](tokens/tokens.json) | Los valores: color, espacio y radio. Es como las variables de Figma |
| [`contracts/`](contracts/button.json) | La ficha de cada componente: para qué sirve, cuándo no usarlo, sus propiedades (`props`), sus tokens y sus reglas |

Para ver el resultado no hace falta abrir el código: está en [Storybook](https://lago-gif.github.io/flujo-ds-codigo/).

### Las demás carpetas

No hace falta leerlas para diseñar.

| Carpeta | Qué es | Quién la escribe |
| --- | --- | --- |
| `src/components/` | Los componentes programados | Claude, siguiendo el contrato |
| `src/screens/` | Las pantallas hechas con esos componentes, como Reserva | Claude |
| `src/styles/` | Los tokens traducidos a CSS, que es lo que lee la web | Se genera sola |
| `figma/` | La lista de lo que hay en Figma, para poder compararlo | Claude, leyendo Figma |
| `scripts/` | Dos robots: uno traduce los tokens a CSS y otro es el corrector (`check`) | Claude |
| `.storybook/` | La configuración de Storybook. Los ejemplos están en `src/` | Claude |
| `.github/workflows/` | Lo que GitHub hace solo: comprobar cada PR y publicar Storybook | Claude |

Los archivos sueltos:

- `AGENTS.md`: las reglas que sigue la IA. `CLAUDE.md` solo le dice a Claude que lea ese archivo.
- `GAPS.md`: lo que falta por decidir.
- `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts` y `.gitignore`: configuración técnica. No hace falta abrirlos.

### El camino de un color

1. `tokens/tokens.json` **decide** el valor: `blue.600` es `#0369a1`.
2. `src/styles/tokens.css` lo **traduce** para la web. Se genera solo.
3. `src/components/button.css` lo **usa** en el botón.

### Por qué un componente tiene tres archivos

- `button.tsx`: **qué es**. Su estructura y sus propiedades, como el componente de Figma.
- `button.css`: **cómo se ve**. Color, márgenes, hover y foco.
- `button.stories.tsx`: **cómo se enseña**. Los ejemplos que se ven en Storybook.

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
