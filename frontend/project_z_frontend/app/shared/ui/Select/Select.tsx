import React, { useEffect, useId, useRef, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "~/shared/lib";

export interface Option {
  value: string | number;
  label: string;
}

interface SelectProps {
  label?: string;
  options: Option[];
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
  disabled?: boolean;
  triggerColorClass?: string;
  getOptionClass?: (value: string | number) => string;
  contentClassName?: string;
  listClassName?: string;
}

const SELECT_CLASSES = {
  base: "w-full flex items-center justify-between rounded-lg border px-4 py-2 text-[13px] font-medium outline-none transition-all cursor-pointer select-none text-left disabled:cursor-not-allowed disabled:opacity-70",
  error: "border-danger focus:ring-1 focus:ring-danger ring-danger",
  default: "border-border/60 focus:border-primary focus:ring-1 focus:ring-primary",
};

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  className = "",
  error,
  disabled,
  triggerColorClass = "",
  getOptionClass,
  contentClassName = "",
  listClassName = "",
}) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(
    (opt) => String(opt.value) === String(value)
  );

  const isMargin = (c: string) =>
    c.startsWith("m-") ||
    c.startsWith("mb-") ||
    c.startsWith("mt-") ||
    c.startsWith("mx-") ||
    c.startsWith("my-");
  const containerClasses = className.split(" ").filter(isMargin).join(" ");

  const selectClasses = className
    .split(" ")
    .filter((c) => !isMargin(c) && c !== "text-foreground")
    .join(" ");

  const hasCustomBg = className.includes("bg-");
  const backgroundStyle = hasCustomBg ? "" : "bg-background";

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      listRef.current
        ?.querySelector<HTMLElement>('[data-select-option="true"][data-selected="true"]')
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, value]);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full min-w-0", containerClasses)}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "text-xs font-medium ml-1",
            className.includes("text-") ? "" : "text-foreground"
          )}
        >
          {label}
        </label>
      )}

      <DropdownMenu.Root open={open} onOpenChange={setOpen} modal={false}>
        <DropdownMenu.Trigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            className={cn(
              SELECT_CLASSES.base,
              backgroundStyle,
              error ? SELECT_CLASSES.error : SELECT_CLASSES.default,
              selectClasses
            )}
          >
            <span
              className={cn(
                "truncate",
                triggerColorClass ? triggerColorClass : "text-foreground"
              )}
            >
              {selectedOption
                ? selectedOption.label
                : placeholder || "Select option..."}
            </span>
            <svg
              className="h-3.5 w-3.5 fill-current text-muted-foreground ml-2 shrink-0"
              viewBox="0 0 20 20"
            >
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
            </svg>
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={6}
            onPointerDownOutside={(e) => {
              const target = e.target as HTMLElement;
              if (target.closest("[data-radix-focus-guard]")) {
                e.preventDefault();
              }
            }}
            className={cn("z-[3000] w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)] bg-card border border-border rounded-lg shadow-xl overflow-hidden p-1 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", contentClassName)}
          >
            <div ref={listRef} className={cn("custom-scrollbar w-full max-h-60 overflow-y-auto", listClassName)}>

              {placeholder && (
                <div className="px-3 py-1.5 text-[11px] font-bold text-muted-foreground/50 uppercase tracking-wider select-none">
                  {placeholder}
                </div>
              )}

              {options.map((option) => {
                const isSelected = String(option.value) === String(value);
                const optionColorClass = getOptionClass
                  ? getOptionClass(option.value)
                  : "text-foreground";

                return (
                  <DropdownMenu.Item
                    key={option.value}
                    data-select-option="true"
                    data-selected={isSelected}
                    onPointerDown={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    onSelect={() => {
                      onChange(String(option.value));
                    }}
                    className={cn(
                      "w-full text-left rounded-lg px-3 py-2 text-[13px] font-medium transition-all mb-0.5 last:mb-0 flex items-center justify-between outline-none cursor-pointer select-none text-foreground",
                      isSelected
                        ? "bg-muted font-semibold"
                        : "hover:bg-muted/40 active:bg-muted focus:bg-muted/40"
                    )}
                  >
                    <span className={optionColorClass}>{option.label}</span>

                    {isSelected && (
                      <svg
                        className={cn("h-3.5 w-3.5 flex-shrink-0 stroke-current", optionColorClass)}
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </DropdownMenu.Item>
                );
              })}
            </div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      {error && (
        <span className="text-xs text-danger ml-1 mt-0.5">{error}</span>
      )}
    </div>
  );
};

export default Select;