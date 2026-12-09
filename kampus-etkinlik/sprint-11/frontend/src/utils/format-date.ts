// "15-10-2026" -> "15 Ekim 2026" (ekranda gösterim)
export function formatDate(dateString: string) {
    const parts = dateString.split("-");
    if (parts.length === 3) {
        const dateObj = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
        return dateObj.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }
    return dateString;
}

// API -> tarih kutusu: "15-10-2026" -> "2026-10-15"
export function apiDateToInput(apiDate: string): string {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(apiDate);
    if (!m) return "";
    return `${m[3]}-${m[2]}-${m[1]}`;
}

// tarih kutusu -> API: "2026-10-15" -> "15-10-2026"
export function inputDateToApi(inputDate: string): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inputDate);
    if (!m) return inputDate;
    return `${m[3]}-${m[2]}-${m[1]}`;
}
