import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage, getErrorStatus } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Giriş Yap - Kampüs Etkinlikleri";
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (submitting) return;

        // 1) vizedeki alan kontrolleri
        const found: { email?: string; password?: string } = {};
        if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
        if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
        setErrors(found);
        setFormError("");
        if (Object.keys(found).length > 0) return;

        // 2) API'ye git
        setSubmitting(true);
        try {
            await login(email.trim(), password);
            navigate("/admin");
        } catch (err) {
            // 401: hangisinin yanlış olduğu söylenmez
            setFormError(
                getErrorStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err)
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div style={{ maxWidth: '400px', margin: '40px auto', padding: '20px' }}>
            <h2>Giriş Yap</h2>
            <form onSubmit={handleSubmit} noValidate>
                {formError && <p className="hata-kutusu" role="alert">{formError}</p>}
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="email">E-posta</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    {errors.email && <span className="hata-metni">{errors.email}</span>}
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="password">Şifre</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {errors.password && <span className="hata-metni">{errors.password}</span>}
                </div>
                <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                    {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
                </button>
            </form>
            <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'space-between' }}>
                <Link to="/forgot-password">Şifremi unuttum</Link>
                <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
            </div>
        </div>
    );
}
