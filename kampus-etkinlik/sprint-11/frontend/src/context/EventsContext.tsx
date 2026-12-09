import React, { createContext, useContext, useEffect, useState } from 'react';
import * as eventService from '../api/event-service';
import { getErrorMessage } from '../api/client';
import type { CampusEvent, EventFormData, EventPayload } from '../types/campus-events';
import { inputDateToApi } from '../utils/format-date';

interface EventsContextValue {
    events: CampusEvent[];
    loading: boolean;
    error: string;
    addEvent: (data: EventFormData) => Promise<CampusEvent>;
    updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
    deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevir (owner YOK: backend token'dan belirler)
function toPayload(data: EventFormData): EventPayload {
    return {
        title: data.title.trim(),
        category: data.category as EventPayload["category"],
        date: inputDateToApi(data.date),
        time: data.time,
        location: data.location.trim(),
        capacity: Number(data.capacity),
        description: data.description.trim(),
    };
}

export function EventProvider({ children }: { children: React.ReactNode }) {
    const [events, setEvents] = useState<CampusEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Bileşen ilk açıldığında liste API'den gelir
    useEffect(() => {
        let cancelled = false;
        eventService
            .getEvents()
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

    // Önce API, sonra state: istek başarısız olursa ekran yalan söylemez
    async function addEvent(data: EventFormData) {
        const created = await eventService.createEvent(toPayload(data));
        setEvents((prev) => [...prev, created]); // form verisi değil, backend yanıtı
        return created;
    }

    async function updateEvent(id: string, data: EventFormData) {
        const updated = await eventService.updateEvent(id, toPayload(data));
        setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
        return updated;
    }

    async function deleteEvent(id: string) {
        await eventService.deleteEvent(id);
        setEvents((prev) => prev.filter((e) => e._id !== id));
    }

    return (
        <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
            {children}
        </EventsContext.Provider>
    );
}

export function useEvents() {
    const value = useContext(EventsContext);
    if (value === null) {
        throw new Error("Provider yok");
    }
    return value;
}
