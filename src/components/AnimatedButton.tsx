import React from "react";
import { cn } from "@/lib/utils";
import { ProjectStack } from "@/types/project.type";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip";

type AnimatedButtonProps = ProjectStack & {
  idx: number;
};

/**
 * Stack badge button using GPU-only transform + Tooltip on hover.
 * Avoids width/layout animations on overlapping items so siblings never jitter.
 */
export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  buttonKey,
  label,
  Icon,
  className,
  idx,
}) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          key={buttonKey}
          type="button"
          aria-label={label}
          tabIndex={0}
          className={cn(
            "border-border bg-card hover:bg-background-hover relative z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-full border shadow-xs outline-none",
            "transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "hover:z-30 hover:-translate-y-0.5 hover:scale-105 focus-visible:z-30 focus-visible:ring-2 focus-visible:ring-blue-500 active:scale-[0.97]",
            idx !== 0 && "-ml-2",
          )}
        >
          {Icon ? (
            <Icon
              className={cn(
                className,
                "size-4 shrink-0 opacity-75 grayscale transition-[filter,opacity] duration-150 group-hover:opacity-100 group-hover:grayscale-0",
              )}
              aria-hidden={true}
            />
          ) : (
            <span className="text-foreground flex size-4 shrink-0 items-center justify-center text-xs font-bold">
              {label?.[0]}
            </span>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
};
