"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";

type Errors = { email?: string; password?: string; confirmPassword?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const next: Errors = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!EMAIL_PATTERN.test(email.trim()))
      next.email = "Enter a valid email address";
    if (!password) next.password = "Password is required";
    if (!confirmPassword) next.confirmPassword = "Please confirm your password";
    else if (confirmPassword !== password)
      next.confirmPassword = "Passwords do not match";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    // placeholder until real auth exists; never log the raw password
    console.log("Signup submitted", {
      email: email.trim(),
      password: "*".repeat(password.length),
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor="signup-email" className="form-label">
          Email
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "signup-email-error" : undefined}
          className="form-input"
        />
        {errors.email && (
          <p id="signup-email-error" role="alert" className="form-error">
            {errors.email}
          </p>
        )}
      </div>

      <PasswordInput
        id="signup-password"
        name="password"
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        error={errors.password}
      />

      <PasswordInput
        id="signup-confirm-password"
        name="confirmPassword"
        label="Confirm password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        autoComplete="new-password"
        error={errors.confirmPassword}
      />

      <button type="submit" className="btn">
        Sign Up
      </button>

      <p className="form-link">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </form>
  );
}
