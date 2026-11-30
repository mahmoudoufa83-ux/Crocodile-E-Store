import "../styles/Login.css";

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function Login() {
  const { language } = useLanguage();
  const t = translations[language];
  const navigate = useNavigate();

  const {
    login,
    user,
    loading,
  } = useAuth();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");

    const success = await login(
      email,
      password
    );

    if (!success) {
      setError(t.auth.invalidCredentials);
    }
  }

  useEffect(() => {
    if (loading) return;

    if (!user) return;

    if (user.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/");
    }
  }, [user, loading, navigate]);

  return (
    <section className="login-page">
      <form
        className="login-form"
        onSubmit={handleSubmit}
      >
        <h2>{t.auth.welcomeBack}</h2>

        <p>{t.auth.loginToAccount}</p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <input
          type="email"
          placeholder={t.auth.emailAddress}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          required
        />

        <input
          type="password"
          placeholder={t.auth.password}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError("");
          }}
          required
        />

        <button type="submit">
          {t.auth.loginButton}
        </button>

        <span>
          {t.auth.dontHaveAccount}

          <Link to="/register">
            {t.auth.register}
          </Link>
        </span>
      </form>
    </section>
  );
}

export default Login;