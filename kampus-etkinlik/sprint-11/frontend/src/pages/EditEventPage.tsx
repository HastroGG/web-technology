import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EventForm from '../components/forms/EventForm';
import { getEventById } from '../api/event-service';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useEvents } from '../context/EventsContext';
import type { CampusEvent } from '../types/campus-events';
import { apiDateToInput } from '../utils/format-date';

export default function EditEventPage() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const { updateEvent } = useEvents();
    const navigate = useNavigate();

    const [event, setEvent] = useState<CampusEvent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        document.title = "Etkinliği Düzenle - Kampüs Etkinlikleri";
    }, []);

    // Adres elle yazılarak da açılabilir: etkinlik id ile API'den istenir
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
            <section style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
                <p className="hata-kutusu" role="alert">{error || "Kayıt bulunamadı."}</p>
                <Link to="/admin">← Yönetime dön</Link>
            </section>
        );
    }

    // Sahibi değilse form yerine mesaj göster
    if (user === null || event.owner !== user._id) {
        return (
            <section style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
                <p className="hata-kutusu" role="alert">Bu etkinlik size ait değil.</p>
                <Link to="/admin">← Yönetime dön</Link>
            </section>
        );
    }

    return (
        <section style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
            <h2>Etkinliği Düzenle</h2>
            <EventForm
                initialData={{
                    title: event.title,
                    category: event.category,
                    date: apiDateToInput(event.date), // GG-AA-YYYY -> YYYY-AA-GG
                    time: event.time,
                    location: event.location,
                    capacity: String(event.capacity),
                    description: event.description ?? ""
                }}
                submitText="Güncelle"
                onSubmit={async (data) => {
                    await updateEvent(event._id, data);
                    navigate("/admin");
                }}
            />
        </section>
    );
}
