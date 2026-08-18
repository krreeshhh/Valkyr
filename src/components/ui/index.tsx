import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    className?: string;
    hover?: boolean;
}

export function Card({ children, className, hover = false, ...props }: CardProps) {
    return (
        <div
            className={cn(
                "arch-card p-8 bg-white/40 backdrop-blur-xl border border-white/20",
                hover && "hover:-translate-y-1 hover:shadow-xl transition-all duration-300",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'black';
    fullWidth?: boolean;
}

export function Button({
    children,
    variant = 'primary',
    fullWidth = false,
    className,
    ...props
}: ButtonProps) {
    const variants = {
        primary: "active-glass shadow-lg hover:shadow-xl",
        secondary: "bg-white/50 backdrop-blur-md text-slate-900 hover:bg-white/80 border border-white/40",
        outline: "bg-transparent border border-slate-200 text-slate-900 hover:bg-white/20 hover:backdrop-blur-sm",
        ghost: "bg-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/50",
        black: "bg-black/90 backdrop-blur-md text-white hover:bg-black shadow-xl border border-white/10"
    };

    return (
        <button
            className={cn(
                "px-8 py-3 arch-button-capsule font-bold text-sm tracking-tight transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
                variants[variant],
                fullWidth && "w-full",
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
}
