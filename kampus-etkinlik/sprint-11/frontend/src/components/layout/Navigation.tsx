import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navigation() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate('/');
    }

    const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '');

    return (
        <nav className="menu">
            <NavLink to="/" className={linkClass}>
                Ana Sayfa
            </NavLink>
            <NavLink to="/events" className={linkClass}>
                Etkinlikler
            </NavLink>

            {/* Token kontrolü sürerken oturum bölümü boş kalır (yanıp sönmesin) */}
            {!loading && user && (
                <>
                    <NavLink to="/admin" className={linkClass}>
                        Yönetim
                    </NavLink>
                    <span className="menu-kullanici">
                        <span className="kullanici-adi">{user.name}</span>
                        <button type="button" className="cikis-butonu" onClick={handleLogout}>
                            Çıkış
                        </button>
                    </span>
                </>
            )}

            {!loading && !user && (
                <>
                    <NavLink to="/login" className={linkClass}>
                        Giriş Yap
                    </NavLink>
                    <NavLink to="/register" className={linkClass}>
                        Kayıt Ol
                    </NavLink>
                </>
            )}
        </nav>
    );
}
