// Backend'deki enum ile aynı olmalı (backend/src/models/event-model.js)
export const CATEGORIES = ["Seminer", "Atölye", "Söyleşi", "Yarışma", "Konser"] as const;

export type Category = (typeof CATEGORIES)[number];

// API'den gelen etkinlik: kimlik _id, sahibi owner, tarih "GG-AA-YYYY"
export interface CampusEvent {
    _id: string;
    title: string;
    category: Category;
    date: string;
    time: string;
    location: string;
    description?: string;
    capacity: number;
    owner: string;
    image?: string;
    createdAt?: string;
    updatedAt?: string;
}

// Formdaki değerler (hepsi metin; tarih kutudan "YYYY-AA-GG" gelir)
export interface EventFormData {
    title: string;
    category: Category | "";
    date: string;
    time: string;
    location: string;
    capacity: string;
    description: string;
}

// API'ye giden gövde: owner YOK (backend token'dan belirler)
export interface EventPayload {
    title: string;
    category: Category;
    date: string; // GG-AA-YYYY
    time: string;
    location: string;
    capacity: number;
    description: string;
}

export interface User {
    _id: string;
    name: string;
    email: string;
}
