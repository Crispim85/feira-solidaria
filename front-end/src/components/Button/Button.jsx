import React from "react";

export function Button({
  children,
  onClick,
  className = "",
  fullWidth = false,
  variant = "solid",
  type = "button",
  disabled = false,
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-200 transition";
  const variants = {
    solid: "bg-rose-500 text-white hover:bg-rose-600",
    primary: "bg-rose-500 text-white hover:bg-rose-600",
    outline: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50",
    ghost: "bg-transparent text-slate-700 hover:bg-slate-50",
  };
  const classes = [
    base,
    variants[variant] || variants.solid,
    fullWidth ? "w-full" : "",
    disabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-md cursor-pointer",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} onClick={onClick} className={classes} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}

export default Button;
