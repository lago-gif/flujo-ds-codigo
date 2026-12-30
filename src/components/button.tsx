import type { ButtonHTMLAttributes, ReactNode } from "react";
import "../styles/tokens.css";
import "./button.css";

// El aspecto lo decide el design system: no se puede cambiar desde fuera con className o style.
type NativeProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "style">;

export interface ButtonProps extends NativeProps {
  /** Jerarquía de la acción. Un solo primary por grupo de acciones. */
  variant?: "primary" | "secondary" | "ghost";
  /** Desactiva el botón. */
  disabled?: boolean;
  /** Texto del botón. Empieza por un verbo y dice qué va a pasar. */
  children: ReactNode;
}

/** Lanza una acción en la pantalla actual. Para navegar a otra página, usa un enlace. */
export function Button({ variant = "primary", disabled = false, children, ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} className={`button button--${variant}`} disabled={disabled}>
      {children}
    </button>
  );
}
