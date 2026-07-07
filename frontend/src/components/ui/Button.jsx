import React from "react";

const Button = ({
  text,
  icon = null,
  iconPosition = "right",

  type = "button",
  onClick,

  loading = false,
  disabled = false,

  width = "w-full",
  height = "h-14",

  variant = "primary",

  className = "",
}) => {
  const variants = {
    primary: `
      bg-[var(--primary)]
      text-white
      hover:bg-[var(--primary-hover)]
      shadow-md cursor-pointer
    `,

    secondary: `
      bg-[var(--surface)]
      text-[var(--primary)]
      border
      border-[var(--border)]
      hover:bg-[var(--primary-light)] cursor-pointer
    `,

    danger: `
      bg-[var(--danger)]
      text-white
      hover:opacity-90 cursor-pointer
    `,

    success: `
      bg-[var(--success)]
      text-white
      hover:opacity-90 cursor-pointer
    `,

    ghost: `
      bg-transparent
      text-[var(--primary)]
      hover:bg-[var(--primary-light)]
    `,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        
        ${width}
        ${height}
        ${variants[variant]}
        
        active:scale-95
        rounded-2xl
        font-semibold
        text-base

        transition-all
        duration-200

        disabled:opacity-60
        disabled:cursor-not-allowed
        cursor-pointer

        flex
        items-center
        justify-center
        gap-2

        ${className}
      `}
    >
      {loading ? (
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          <span>Loading...</span>
        </div>
      ) : (
        <>
          {icon && iconPosition === "left" && icon}

          {text && <span>{text}</span>}

          {icon && iconPosition === "right" && icon}
        </>
      )}
    </button>
  );
};

export default Button;