import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../cn";

const sizes = {
  sm: "h-8 px-2.5 text-xs",
  md: "h-9 px-3 text-sm",
  lg: "h-10 px-3.5 text-sm",
} as const;

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  inputSize?: keyof typeof sizes;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, inputSize = "md", leftIcon, rightIcon, error, ...props }, ref) => {
    return (
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-text-muted">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full rounded-input border bg-surface-0 font-normal text-text-primary placeholder:text-text-muted transition-colors duration-150",
            "focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20",
            "disabled:pointer-events-none disabled:opacity-50",
            error && "border-error focus:border-error focus:ring-error/20",
            !error && "border-border",
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            sizes[inputSize],
            className,
          )}
          {...props}
        />
        {rightIcon && (
          <span className="pointer-events-none absolute right-3 text-text-muted">
            {rightIcon}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
