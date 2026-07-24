"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { login, selectAuth } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function AdminLoginPage() {
  const dispatch = useAppDispatch();
  const { status, error, token } = useAppSelector(selectAuth);
  const router = useRouter();
  const [email, setEmail] = useState("admin@lumina.dev");
  const [password, setPassword] = useState("Admin@12345");

  useEffect(() => {
    if (token) router.replace("/admin");
  }, [token, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      router.replace("/admin");
    }
  }

  return (
    <div className="login-page admin-body">
      <form className="admin-card login-card form-grid" onSubmit={onSubmit}>
        <div>
          <h1>Lumina Admin</h1>
          <p className="muted">Sign in to manage website content</p>
        </div>
        <div className="form-row">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
        <div className="form-row">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Signing in…" : "Login"}
        </button>
        <p className="muted">
          Default credentials are seeded for local demos. Change them via environment
          variables before any real deployment.
        </p>
      </form>
    </div>
  );
}
