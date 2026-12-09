import { Link } from 'react-router-dom';
import { useEffect, useState } from "react";
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventsContext';
import { formatDate } from '../utils/format-date';

export default function AdminPage() {
    const { events, loading, error, deleteEvent } = useEvents();
    const { user } = useAuth();
    const [actionError, setActionError] = useState("");
    const [deletingId, setDeletingId] = useState("");

    useEffect(() => {
        document.title = "Yönetim - Kampüs Etkinlikleri";
    }, []);

    async function handleDelete(id: string, title: string) {
        if (!window.confirm(`"${title}" etkinliği silinsin mi?`)) return;
        setActionError("");
        setDeletingId(id);
        try {
            // Önce API, sonra state (context içinde)
            await deleteEvent(id);
        } catch (err) {
            setActionError(getErrorMessage(err)); // 403: "Bu etkinlik size ait değil."
        } finally {
            setDeletingId("");
        }
    }

    return (
        <section style={{ padding: '20px' }}>
            <h2>Etkinlik Yönetimi</h2>
            <Link to="/admin/new" className="btn" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
                + Yeni etkinlik
            </Link>

            {actionError && <p className="hata-kutusu" role="alert">{actionError}</p>}

            {loading ? (
                <p className="sonuc">Yükleniyor…</p>
            ) : error ? (
                <p className="hata-kutusu" role="alert">{error}</p>
            ) : events.length === 0 ? (
                <p className="sonuc">Henüz etkinlik yok.</p>
            ) : (
                <table className="tablo" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ color: '#fff' }}>
                            <th style={{ padding: '10px' }}>Etkinlik</th>
                            <th>Tarih</th>
                            <th>Kategori</th>
                            <th>İşlemler</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((ev) => {
                            // Düzenle / Sil yalnızca etkinliğin sahibine görünür
                            const isOwner = user !== null && ev.owner === user._id;
                            return (
                                <tr key={ev._id} style={{ borderBottom: '1px solid #ddd' }}>
                                    <td data-baslik="Etkinlik" style={{ padding: '10px' }}>{ev.title}</td>
                                    <td data-baslik="Tarih">{formatDate(ev.date)}</td>
                                    <td data-baslik="Kategori">{ev.category}</td>
                                    <td data-baslik="İşlemler" className="islemler">
                                        {isOwner ? (
                                            <>
                                                <Link to={`/admin/${ev._id}/edit`} style={{ marginRight: '10px', background: 'var(--renk-ana)', color: '#fff', padding: '5px 10px', textDecoration: 'none', borderRadius: '4px' }}>Düzenle</Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(ev._id, ev.title)}
                                                    disabled={deletingId === ev._id}
                                                    className="buton-sil"
                                                    style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 10px', cursor: 'pointer', borderRadius: '4px' }}
                                                >
                                                    {deletingId === ev._id ? 'Siliniyor…' : 'Sil'}
                                                </button>
                                            </>
                                        ) : (
                                            <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Başkasına ait</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </section>
    );
}
