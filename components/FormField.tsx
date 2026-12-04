"use client";

import { useState } from "react";
import { Control, FieldValues, Path } from "react-hook-form";
import { Eye, EyeOff, LucideIcon } from "lucide-react";

import {
  FormControl,
  FormField as FormFieldRoot,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password";
  icon?: LucideIcon;
  autoComplete?: string;
  labelAction?: React.ReactNode;
}

const FormField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
  icon: Icon,
  autoComplete,
  labelAction,
}: FormFieldProps<T>) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <FormFieldRoot
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="auth-field">
          <div className="flex items-center justify-between gap-2">
            <FormLabel className="label">{label}</FormLabel>
            {labelAction}
          </div>
          <div className="relative">
            {Icon && (
              <Icon
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-light-400"
                aria-hidden
              />
            )}
            <FormControl>
              <Input
                className={cn("input", Icon && "has-icon", isPassword && "has-toggle")}
                type={isPassword && visible ? "text" : type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                {...field}
                value={field.value ?? ""}
              />
            </FormControl>
            {isPassword && (
              <button
                type="button"
                className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-light-400 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
              >
                {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              </button>
            )}
          </div>
          <FormMessage className="auth-field-error" />
        </FormItem>
      )}
    />
  );
};

export default FormField;
