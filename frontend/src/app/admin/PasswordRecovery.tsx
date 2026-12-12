import { useEffect, useState, type FormEvent } from "react";
import { adminApi } from "./api/adminApi";

export default function PasswordRecovery({ mode, onBack }: { mode: "forgot" | "reset"; onBack: () => void }) {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (mode === "reset") window.history.replaceState({}, "", window.location.pathname + window.location.search);
  }, [mode]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (mode === "reset" && password !== confirmation) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const result = mode === "forgot" ? await adminApi.forgotPassword(email.trim()) : await adminApi.resetPassword(token, password);
      if (mode === "reset") {
        localStorage.removeItem("portfolio-admin-token");
        setPassword(""); setConfirmation("");
      }
      setMessage(result.message);
    } catch (error) { setError(error instanceof Error ? error.message : "Unable to complete this request. Please try again."); }
    finally { setBusy(false); }
  };
  const inputClass = "mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12 text-foreground">
      <div className="w-full max-w-md rounded-3xl border border-border bg-muted p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-primary-text">Portfolio Admin</p>
        <h1 className="text-xl font-bold">{mode === "forgot" ? "Forgot password?" : "Choose a new password"}</h1>
        <p className="mb-6 mt-3 text-sm leading-relaxed text-muted-foreground">{mode === "forgot" ? "Enter your admin email. We’ll email a reset link to the configured recovery inbox." : "Use 12–256 characters. Saving your password will sign out existing sessions."}</p>
        {message ? <p role="status" className="text-sm text-success">{message}</p> : mode === "reset" && !token ? (
          <p role="alert" className="text-sm text-destructive">This link is missing its reset token. Open the link from your email or request a new one.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {mode === "forgot" ? <div>
              <label htmlFor="recovery-email" className="text-sm text-muted-foreground">Admin email</label>
              <input id="recovery-email" type="email" required maxLength={254} autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
            </div> : <>
              <div><label htmlFor="new-password" className="text-sm text-muted-foreground">New password</label>
                <input id="new-password" type="password" required minLength={12} maxLength={256} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} /></div>
              <div><label htmlFor="confirm-password" className="text-sm text-muted-foreground">Confirm new password</label>
                <input id="confirm-password" type="password" required minLength={12} maxLength={256} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className={inputClass} /></div>
            </>}
            {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Please wait…" : mode === "forgot" ? "Send reset link" : "Save new password"}</button>
          </form>
        )}
        <button type="button" onClick={onBack} className="mt-6 rounded-lg py-2 text-sm font-medium text-primary-text">Back to login</button>
      </div>
    </main>
  );
}
