import "../styles/Login.css";

import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

function Register() {
  const { language } = useLanguage();
  const t = translations[language];
  const navigate = useNavigate();

  const { register } = useAuth();

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError(t.auth.passwordsMismatch);
      return;
    }

    const success = await register(
      name,
      email,
      password
    );

    if (!success) {
      setError(
        "Registration failed. Please check your email and password."
      );
      return;
    }

    navigate("/");
  }

  return (
    <section className="login-page">
      <form
        className="login-form"
        onSubmit={handleSubmit}
      >
        <h2>{t.auth.createAccount}</h2>

        <p>{t.auth.registerNewAccount}</p>

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}

        <input
          type="text"
          placeholder={t.auth.name}
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          required
        />

        <input
          type="email"
          placeholder={t.auth.emailAddress}
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder={t.auth.password}
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder={t.auth.confirmPassword}
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
          required
        />

        <button type="submit">
          {t.auth.registerButton}
        </button>

        <span>
          {t.auth.haveAccount}

          <Link to="/login">
            {t.auth.login}
          </Link>
        </span>
      </form>
    </section>
  );
}

export default Register;