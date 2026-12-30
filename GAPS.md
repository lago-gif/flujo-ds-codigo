# Lo que falta en el design system

Si necesitas un componente o un token que no existe, apúntalo aquí. Una persona decide si se crea.

| Dónde | Qué falta | Cómo se ha resuelto por ahora |
| --- | --- | --- |
| Button | Token de color para el foco | Contorno con `component.button.text.secondary` |
| Button | Tokens de color para disabled | Opacidad 0.5 sobre los colores normales |
| Button | Tokens de fondo para el hover de secondary y de ghost | El texto se subraya |
| Button | Token de color para el borde de secondary | `component.button.text.secondary` |
| Button | Tokens de tipografía | Letra del sistema, 600, 1rem/1.5, fija en `button.css` |
| Button | Tokens de grosor de borde y de foco | 1px, 2px y separación de 2px, fijos en `button.css` |
| Pantalla Reserva | Componente de enlace. «Ver ficha» lleva a otra página y el contrato de Button lo prohíbe | Enlace HTML con `semantic.color.text.brand` y los márgenes `semantic.space.action` |
| Pantalla Reserva | Estilos de texto para título y párrafo | HTML sin componente: letra del sistema, 1rem/1.5, título al tamaño del navegador |
| Pantalla Reserva | Token de color para el texto normal (título y párrafo) | Negro del navegador |
| Pantalla Reserva | Tokens semánticos de espacio para pantallas | Primitivos `space.200` y `space.400` |
| Button | Regla de ancho en móvil: el contrato no dice si ocupa todo el ancho | La pantalla lo estira; `button.css` no cambia |
