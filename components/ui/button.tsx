import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "amber"
    | "dark";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-md text-xs font-semibold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

    const variantStyles = {
      default: "bg-deep-purple text-warm-cream hover:bg-vibrant-purple hover:shadow-pill font-bold shadow-sm",
      amber: "bg-deep-purple text-warm-cream hover:bg-vibrant-purple hover:shadow-pill font-bold shadow-pill",
      destructive: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
      outline:
        "border-1.5 border-deep-purple/25 bg-transparent text-deep-purple hover:border-vibrant-purple hover:text-vibrant-purple hover:bg-soft-lavender/20 font-bold",
      secondary: "bg-soft-lavender text-deep-purple hover:bg-soft-lavender/80 font-bold",
      ghost: "text-deep-purple/80 hover:bg-soft-lavender/20 hover:text-deep-purple",
      link: "text-vibrant-purple hover:text-deep-purple underline-offset-4 hover:underline p-0 font-bold",
      dark: "bg-deep-purple text-warm-cream hover:bg-vibrant-purple",
    };

    const sizeStyles = {
      default: "h-11 px-5 py-2.5",
      sm: "h-9 rounded-md px-3 text-xs",
      lg: "h-12 rounded-md px-8 text-sm",
      icon: "h-10 w-10",
    };

    return (
      <Comp
        className={cn(
          baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
