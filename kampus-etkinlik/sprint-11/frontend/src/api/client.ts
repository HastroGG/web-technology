import axios from "axios";

export const TOKEN_KEY = "token";

// Bütün istekler bu tek istemciden geçer. Adres yalnızca .env'den gelir.
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten önce: token varsa Authorization başlığına ekle
api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Hatadan HTTP durum kodunu al (yanıt yoksa undefined)
export function getErrorStatus(err: unknown): number | undefined {
    return axios.isAxiosError(err) ? err.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevir
export function getErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        // Yanıt hiç yoksa sunucuya ulaşılamamıştır
        if (!err.response) return "Sunucuya ulaşılamadı.";
        switch (err.response.status) {
            case 401:
                return "Giriş yapmalısınız.";
            case 403:
                return "Bu etkinlik size ait değil.";
            case 404:
                return "Kayıt bulunamadı.";
            default: {
                const message = err.response.data?.error?.message;
                return typeof message === "string" && message
                    ? message
                    : "Beklenmeyen bir hata oluştu.";
            }
        }
    }
    return err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.";
}
