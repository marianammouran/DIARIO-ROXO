import type { Dashboard } from "../types/dashboard";
import { api } from "./api";

export async function buscarDashboard(): Promise<Dashboard> {
    const resposta = await api.get<Dashboard>("Dashboard");
    return resposta.data;
}
