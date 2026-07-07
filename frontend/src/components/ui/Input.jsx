import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const Input = ({
    name,
  label,
  type = "text",
  placeholder = "",
  value,
  onChange,
  icon,
  error,
  disabled = false,

  // New Props
  required = false,
  width = "w-full",
  height = "h-14",

  className = "",
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const inputType =
    type === "password"
      ? showPassword
        ? "text"
        : "password"
      : type;

  return (
    <div className={width}>
      {label && (
        <label className="block mb-1 ml-2 text-sm font-medium text-[var(--text-primary)]/70">
          {label}

          {required && (
            <span className="ml-1 text-[var(--danger)]">*</span>
          )}
        </label>
      )}

      <div
        className={`
          flex items-center
          border border-[var(--border)]
          rounded-2xl
          px-4
          ${height}
          bg-[var(--surface)]
          transition-all
          focus-within:border-[var(--primary)]
          focus-within:ring-4
          focus-within:ring-[var(--primary)]/10
          ${className}
        `}
      >
        {icon && (
          <div className="mr-3 text-[var(--text-secondary)]">
            {icon}
          </div>
        )}

        <input
        name={name}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          required={required}
          className="
            flex-1
            bg-transparent
            outline-none
           text-[var(--text-primary)]
placeholder:text-[var(--text-muted)]
          "
        />

        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[var(--text-muted)]
hover:text-[var(--text-secondary)] cursor-pointer transition-all duration-400"
          >
            {showPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1 text-sm text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;