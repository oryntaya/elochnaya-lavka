import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";

export interface ButtonStyle {
  variant?: "primary" | "secondary" | "gold";
  size?: "lg" | "md";
  block?: boolean;
  grow?: boolean;
  done?: boolean;
}

export function buttonClass({ variant = "primary", size = "lg", block, grow, done }: ButtonStyle) {
  return [
    "btn",
    `btn-${variant}`,
    size === "md" && "btn-md",
    block && "btn-block",
    grow && "btn-grow",
    done && "btn-done",
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant, size, block, grow, done, type = "button", ...rest
}: ButtonStyle & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClass({ variant, size, block, grow, done })} {...rest} />;
}

export function ButtonLink({ variant, size, block, grow, done, ...rest }: ButtonStyle & LinkProps) {
  return <Link className={buttonClass({ variant, size, block, grow, done })} {...rest} />;
}
