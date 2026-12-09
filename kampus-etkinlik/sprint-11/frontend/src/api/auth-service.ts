import { api } from "./client";
import type { User } from "../types/campus-events";

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export async function register(payload: RegisterPayload): Promise<User> {
    const { data } = await api.post<User>("/auth/register", payload);
    return data;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/login", payload);
    return data;
}

export async function getCurrentUser(): Promise<User> {
    const { data } = await api.get<User>("/auth/me");
    return data;
}
