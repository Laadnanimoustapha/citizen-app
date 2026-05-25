"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import "./login.css";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email: username, password })
        });

        if (!response.ok) {
          throw new Error("Identifiants incorrects");
        }

        const result = await response.json();
        
        if (result.success) {
          const role = result.role === 'admin' ? 'admin' : 'citizen';
          sessionStorage.setItem("ecitizen_user_role", role);
          sessionStorage.setItem("ecitizen_logged_in", "true");
          if (role === 'admin') {
            router.push("/admin");
          } else {
            router.push("/"); // Redirect to dashboard
          }
        } else {
          throw new Error("Authentification échouée");
        }
      } catch (err) {
        console.error("Login error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    } else {
      setError(true);
    }
  };


  return (
    <div className="login-page-wrapper">
      <div className="login-container">
        <div className="login-header">
          <h1>تسجيل الدخول</h1>
          <p>البوابة الرسمية للشكايات</p>
          <div className="login-divider"></div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              اسم المستخدم
            </label>
            <input
              className="form-input"
              type="text"
              id="username"
              placeholder="أدخل اسم المستخدم"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              كلمة المرور
            </label>
            <input
              className="form-input"
              type="password"
              id="password"
              placeholder="أدخل كلمة المرور"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="error-msg visible">بيانات الدخول غير صحيحة</p>}
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? "جاري التحقق..." : "دخول"}
          </button>
        </form>
      </div>
    </div>
  );
}

