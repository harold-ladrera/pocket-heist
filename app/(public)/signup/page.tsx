import SignupForm from "@/components/SignupForm";

export default function SignupPage() {
  return (
    <div className="center-content">
      <div className="auth-card">
        <h1 className="form-title">Signup for an Account</h1>
        <SignupForm />
      </div>
    </div>
  );
}
