import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth-service';
import { getErrorMessage, getErrorStatus } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface RegisterErrors {
    name?: string;
    email?: string;
    password?: string;
    password2?: string;
}

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [password2, setPassword2] = useState("");
    const [errors, setErrors] = useState<RegisterErrors>({});
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Kayıt Ol - Kampüs Etkinlikleri";
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (submitting) return;

        // 1) vizedeki alan kontrolleri
        const found: RegisterErrors = {};
        if (name.trim().length < 3) found.name = "Ad en az 3 karakter olmalı.";
        if (!email.includes("@")) found.email = "Geçerli e-posta girin.";
        if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
        // Tekrar alanı doldurulduysa eşleşmeli
        if (password2 !== "" && password !== password2) found.password2 = "Şifreler aynı değil.";
        setErrors(found);
        setFormError("");
        if (Object.keys(found).length > 0) return;

        // 2) kayıt, sonra aynı bilgilerle giriş
        setSubmitting(true);
        try {
            await register({ name: name.trim(), email: email.trim(), password });
        } catch (err) {
            setFormError(
                getErrorStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err)
            );
            setSubmitting(false);
            return;
        }

        try {
            await login(email.trim(), password);
            navigate("/admin");
        } catch {
            // Kayıt oldu ama otomatik giriş olmadı: giriş sayfasına yönlendir
            navigate("/login");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div style={{ maxWidth: '400px', margin: '40px auto', padding: '20px' }}>
            <h2>Kayıt Ol</h2>
            <form onSubmit={handleSubmit} noValidate>
                {formError && <p className="hata-kutusu" role="alert">{formError}</p>}
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="name">Ad Soyad</label>
                    <input id="name" name="name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                    {errors.name && <span className="hata-metni">{errors.name}</span>}
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="email">E-posta</label>
                    <input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    {errors.email && <span className="hata-metni">{errors.email}</span>}
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="password">Şifre</label>
                    <input id="password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    {errors.password && <span className="hata-metni">{errors.password}</span>}
                </div>
                <div style={{ marginBottom: '15px' }}>
                    <label htmlFor="password2">Şifre (Tekrar)</label>
                    <input id="password2" name="password2" type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
                    {errors.password2 && <span className="hata-metni">{errors.password2}</span>}
                </div>
                <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                    {submitting ? "Kaydediliyor…" : "Kayıt ol"}
                </button>
            </form>
            <p style={{ marginTop: '15px' }}>Zaten hesabın var mı? <Link to="/login">Giriş yap</Link></p>
        </div>
    );
}
