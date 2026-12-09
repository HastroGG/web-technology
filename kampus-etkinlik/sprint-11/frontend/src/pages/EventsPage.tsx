import { useEffect, useState } from 'react';
import EventFilter from '../components/events/EventFilter';
import EventList from '../components/events/EventList';
import { getEvents } from '../api/event-service';
import { getErrorMessage } from '../api/client';
import { CATEGORIES } from '../types/campus-events';
import type { CampusEvent, Category } from '../types/campus-events';

export default function EventsPage() {
    const [events, setEvents] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchText, setSearchText] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState<Category | "">("");

    useEffect(() => {
        document.title = "Etkinlikler - Kampüs Etkinlikleri";
    }, []);

    // Her tuşta değil, yazma durunca (300 ms) API'ye sor
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchText), 300);
        return () => clearTimeout(timer);
    }, [searchText]);

    // Arama ya da kategori değişince backend'den süzülmüş liste iste
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        getEvents({ search: debouncedSearch, category })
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
            cancelled = true; // eski isteğin yanıtı yeni sonucu ezmesin
        };
    }, [debouncedSearch, category]);

    const filtering = debouncedSearch.trim() !== "" || category !== "";

    return (
        <section>
            <h2>Tüm Etkinlikler</h2>
            <EventFilter
                searchText={searchText}
                onSearchChange={setSearchText}
                category={category}
                onCategoryChange={setCategory}
                categories={[...CATEGORIES]}
            />

            {loading ? (
                <p className="sonuc">Yükleniyor…</p>
            ) : error ? (
                <p className="hata-kutusu" role="alert">{error}</p>
            ) : (
                <>
                    {events.length > 0 && (
                        <p className="sonuc">{events.length} etkinlik listeleniyor.</p>
                    )}
                    <EventList
                        events={events}
                        emptyText={filtering ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."}
                    />
                </>
            )}
        </section>
    );
}
