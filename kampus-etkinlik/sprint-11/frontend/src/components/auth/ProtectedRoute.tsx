import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Giriş isteyen sayfaları sarar
export default function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();

    // Token kontrolü bitmeden karar verme: yenilenince giriş sayfasına atmasın
    if (loading) {
        return <p className="sonuc" role="status">Yükleniyor…</p>;
    }
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
}
