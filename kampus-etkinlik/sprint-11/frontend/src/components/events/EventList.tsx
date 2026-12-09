import type { CampusEvent } from "../../types/campus-events";
import EventCard from "./EventCard";

interface EventListProps {
    events: CampusEvent[];
    emptyText?: string;
}

export default function EventList({ events, emptyText = "Henüz etkinlik yok." }: EventListProps) {
    if (events.length === 0) {
        return <p className="sonuc">{emptyText}</p>;
    }

    return (
        <div className="etkinlik-grid">
            {events.map((event) => (
                <EventCard key={event._id} event={event} />
            ))}
        </div>
    );
}
