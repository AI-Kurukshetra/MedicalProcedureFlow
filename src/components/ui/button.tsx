"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold tracking-[0.01em] transition duration-200 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[linear-gradient(120deg,_#0f58ad_0%,_#3659da_55%,_#7b3dff_100%)] px-5 py-3 text-white shadow-[0_12px_24px_rgba(38,89,181,0.25)] hover:brightness-110",
        outline: "border border-slate-300 bg-white px-5 py-3 text-slate-700 hover:border-slate-400 hover:bg-slate-50",
        soft: "bg-sky-50 px-5 py-3 text-sky-700 hover:bg-sky-100",
      },
      size: {
        default: "h-11",
        sm: "h-9 px-4 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
