import React from "react";
import Link from "next/link";

const VARIANTS = {
  primary:
    "bg-brand-primary text-text-inverted hover:bg-brand-primary-hover border border-transparent shadow-2xs",
  secondary:
    "bg-brand-primary-subdued text-brand-primary hover:bg-brand-secondary-subdued border border-transparent",
  outline:
    "bg-surface-elevated text-text-secondary border border-border-default hover:bg-surface-subtle",
  ghost:
    "bg-transparent text-text-secondary border border-transparent hover:bg-surface-subtle",
  inverted:
    "bg-surface-elevated text-brand-primary hover:bg-brand-primary-subdued border border-transparent",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
  icon: "p-2 text-sm",
};

function renderIcon(Icon, size = 16) {
  if (!Icon) return null;
  if (React.isValidElement(Icon)) return Icon;
  return <Icon size={size} className="shrink-0" />;
}

export default function Button({
  text,
  children,
  variant = "primary",
  size = "md",
  href,
  type = "button",
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
  onClick,
  ...props
}) {
  const baseClass =
    "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;
  const combined = `${baseClass} ${variantClass} ${sizeClass} ${className}`;

  const content = (
    <>
      {renderIcon(leftIcon)}
      {text}
      {children}
      {renderIcon(rightIcon)}
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={combined} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className={combined}
      {...props}
    >
      {content}
    </button>
  );
}
