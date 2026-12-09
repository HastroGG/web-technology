import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUpcomingEvents } from '../api/event-service';
import { getErrorMessage } from '../api/client';
import EventCard from '../components/events/EventCard';
import type { CampusEvent } from '../types/campus-events';

export default function HomePage() {
    const [events, setEvents] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        document.title = "Ana Sayfa - Kampüs Etkinlikleri";
    }, []);

    // Yaklaşan etkinlikler /events/upcoming'ten gelir
    useEffect(() => {
        let cancelled = false;
        getUpcomingEvents()
            .then((list) => {
                if (!cancelled) setEvents(list);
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
    }, []);

    return (
        <div>
            <section style={{ marginBottom: '30px', textAlign: 'center' }}>
                <h2>Kampüsteki Etkinlikleri Keşfedin</h2>
                <p>Üniversitemizdeki tüm akademik, kültürel ve sosyal etkinliklerden haberdar olun.</p>
                <Link to="/events" className="btn" style={{ display: 'inline-block', marginTop: '10px', textDecoration: 'none' }}>
                    Tüm Etkinlikleri Gör
                </Link>
            </section>

            <section>
                <h3>Yaklaşan Etkinlikler</h3>
                {loading ? (
                    <p className="sonuc">Yükleniyor…</p>
                ) : error ? (
                    <p className="hata-kutusu" role="alert">{error}</p>
                ) : events.length === 0 ? (
                    <p className="sonuc">Yaklaşan etkinlik yok.</p>
                ) : (
                    <div className="etkinlik-grid">
                        {events.slice(0, 6).map((event) => (
                            <EventCard key={event._id} event={event} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
