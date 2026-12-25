"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";

type AuthFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "type"
> & {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
};

export function AuthField({
  id,
  label,
  type = "text",
  ...inputProps
}: AuthFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const inputType =
    type === "password" && isPasswordVisible ? "text" : type;

  return (
    <div className="auth-field">
      <div className="auth-field-heading">
        <label htmlFor={id}>{label}</label>
        {type === "password" && (
          <button
            className="password-toggle"
            type="button"
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
          >
            {isPasswordVisible ? "Hide" : "Show"}
          </button>
        )}
      </div>
      <input
        className="auth-input"
        id={id}
        type={inputType}
        {...inputProps}
      />
    </div>
  );
}
