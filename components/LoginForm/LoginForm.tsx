"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";

type Errors = { email?: string; password?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const next: Errors = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // placeholder until real auth exists; never log the raw password
    console.log("Login submitted", {
      email: email.trim(),
      password: "*".repeat(password.length),
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="login-email" className="form-label">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          className="form-input"
        />
        {errors.email && (
          <p id="login-email-error" role="alert" className="form-error">
            {errors.email}
          </p>
        )}
      </div>

      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        error={errors.password}
      />

      <button type="submit" className="btn">
        Log In
      </button>

      <p className="form-link">
        Don&apos;t have an account? <Link href="/signup">Sign up</Link>
      </p>
    </form>
  );
}
