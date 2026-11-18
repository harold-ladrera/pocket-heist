"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import PasswordInput from "@/components/PasswordInput";
import { auth, db } from "@/lib/firebase";
import { generateCodename } from "@/lib/codename";

type Errors = { email?: string; password?: string; confirmPassword?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GENERIC_ERROR = "Something went wrong. Please try again.";

// Maps a Firebase Auth error to a field error or a form-level message.
function mapAuthError(error: unknown): {
  field?: keyof Errors;
  message: string;
} {
  const code = (error as { code?: string } | null)?.code;
  switch (code) {
    case "auth/email-already-in-use":
      return {
        field: "email",
        message: "An account with this email already exists",
      };
    case "auth/invalid-email":
      return { field: "email", message: "Enter a valid email address" };
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return {
        field: "password",
        message: "Password is too weak. Use at least 6 characters.",
      };
    case "auth/network-request-failed":
      return { message: "Network error. Check your connection and try again." };
    case "auth/too-many-requests":
      return { message: "Too many attempts. Please try again later." };
    default:
      return { message: GENERIC_ERROR };
  }
}

export default function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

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

    setFormError("");
    setSubmitting(true);

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      // The account exists and is signed in; failures below are logged, not
      // surfaced, so the user isn't prompted to retry a signup that succeeded.
      try {
        const codename = generateCodename();
        await updateProfile(user, { displayName: codename });
        await setDoc(doc(db, "users", user.uid), { id: user.uid, codename });
      } catch (profileError) {
        console.error("Failed to set up user profile", profileError);
      }

      router.push("/heists");
    } catch (error) {
      const { field, message } = mapAuthError(error);
      if (field) setErrors({ [field]: message });
      else setFormError(message);
      setSubmitting(false);
    }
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

      {formError && (
        <p role="alert" className="form-error">
          {formError}
        </p>
      )}

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Signing up…" : "Sign Up"}
      </button>

      <p className="form-link">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </form>
  );
}
