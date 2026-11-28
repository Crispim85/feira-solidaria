import React from "react";

export function Input({
  label,
  placeholder = "",
  value,
  onChange,
  fullWidth = false,
  type = "text",
  className = "",
  textarea = false,
  name,
  error = false,
  helperText = "",
  ...rest
}) {
  const containerCls = ["flex flex-col gap-1.5", fullWidth ? "w-full" : ""]
    .filter(Boolean)
    .join(" ");
  const borderCls = error
    ? "border-red-400 focus:ring-red-200"
    : "border-slate-200 focus:ring-rose-200";
  const inputCls = `block w-full rounded-xl border ${borderCls} px-4 py-2 text-sm focus:outline-none focus:ring-2`;

  return (
    <div className={`${containerCls} ${className}`.trim()}>
      {label && (
        <label className="text-sm font-medium text-slate-700" htmlFor={name}>
          {label}
        </label>
      )}

      {textarea ? (
        <textarea
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputCls} min-h-[100px] resize-vertical`}
          {...rest}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={inputCls}
          {...rest}
        />
      )}

      {helperText && (
        <p className={`text-xs ${error ? "text-red-600" : "text-slate-500"}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

export default Input;
