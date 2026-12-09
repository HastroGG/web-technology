import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EventDetail from '../components/events/EventDetail';
import { getEventById } from '../api/event-service';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { CampusEvent } from '../types/campus-events';

export default function EventDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [event, setEvent] = useState<CampusEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        document.title = "Etkinlik Detayı - Kampüs Etkinlikleri";
    }, []);

    // Detay listeden bulunmaz: sayfa kendi verisini id ile ister
    useEffect(() => {
        if (!id) return;
        let cancelled = false;
        setLoading(true);
        setError("");
        setEvent(null);
        getEventById(id)
            .then((found) => {
                if (!cancelled) setEvent(found);
            })
            .catch((err) => {
                if (!cancelled) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [id]);

    if (loading) {
        return <p className="sonuc">Yükleniyor…</p>;
    }

    if (error || !event) {
        return (
            <section>
                <p className="hata-kutusu" role="alert">{error || "Kayıt bulunamadı."}</p>
                <Link to="/events">← Listeye dön</Link>
            </section>
        );
    }

    const isOwner = user !== null && user._id === event.owner;

    return (
        <section>
            <h2>{event.title}</h2>
            <EventDetail event={event} />
            <div style={{ marginTop: '20px' }}>
                <Link to="/events">← Listeye dön</Link>
                {isOwner && (
                    <>
                        {' | '}
                        <Link to={`/admin/${event._id}/edit`}>Bu etkinliği güncelle</Link>
                    </>
                )}
            </div>
        </section>
    );
}
