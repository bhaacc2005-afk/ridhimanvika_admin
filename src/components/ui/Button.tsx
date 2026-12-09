"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "gold" | "white";
  size?: "sm" | "md" | "lg";
  href?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const variantStyles = {
  primary:
    "bg-[#142B45] text-white hover:bg-[#1C3A5C] border border-[#142B45]",
  secondary:
    "bg-white text-[#142B45] border border-[#142B45] hover:bg-[#F5F6F7]",
  outline:
    "bg-transparent text-white border border-white/75 hover:bg-white/10",
  gold:
    "bg-[#B99656] text-[#142B45] hover:bg-[#D4B176] border border-[#B99656] font-semibold shadow-xs",
  white:
    "bg-white text-[#142B45] hover:bg-gray-100 border border-white font-semibold shadow-xs",
};

const sizeStyles = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  type = "button",
  onClick,
  disabled = false,
  className,
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center font-medium rounded cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142B45]",
    variantStyles[variant],
    sizeStyles[size],
    disabled && "opacity-50 cursor-not-allowed hover:scale-100 hover:shadow-none",
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
