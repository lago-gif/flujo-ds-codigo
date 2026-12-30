import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";

const meta = {
  title: "Componentes/Button",
  component: Button,
  tags: ["autodocs"],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La acción principal de la pantalla. Solo una por grupo de acciones. */
export const Primary: Story = {
  args: { variant: "primary", children: "Reservar coche" },
};

/** Una acción alternativa, con menos peso que la principal. */
export const Secondary: Story = {
  args: { variant: "secondary", children: "Guardar en favoritos" },
};

/** Una acción de poco peso, sin fondo ni borde. Si lleva a otra página, es un enlace. */
export const Ghost: Story = {
  args: { variant: "ghost", children: "Quitar filtros" },
};

/** La acción todavía no está disponible: el botón no responde al clic. */
export const Disabled: Story = {
  args: { disabled: true, children: "Confirmar compra" },
};
