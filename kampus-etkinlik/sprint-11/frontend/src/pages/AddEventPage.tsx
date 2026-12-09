import { useNavigate } from 'react-router-dom';
import EventForm from '../components/forms/EventForm';
import { useEvents } from '../context/EventsContext';
import { useEffect } from "react";

export default function AddEventPage() {
    const { addEvent } = useEvents();
    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Etkinlik Ekle - Campus Events";
    }, []);

    return (
        <section style={{ maxWidth: '600px', margin: '20px auto', padding: '20px' }}>
            <h2>Etkinlik Ekle</h2>
            <EventForm
                submitText="Kaydet"
                onSubmit={async (data) => {
                    // Hata olursa form yakalar; başarılıysa yönetim sayfasına git
                    await addEvent(data);
                    navigate("/admin");
                }}
            />
        </section>
    );
}
