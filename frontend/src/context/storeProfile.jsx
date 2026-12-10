import { create } from "zustand";
import axios from "axios";

const getAuthHeaders = () => {
    const rawData = localStorage.getItem("auth-token");
    const storedUser = rawData ? JSON.parse(rawData) : null;
    const token = storedUser?.state?.token;

    return {
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
    };
};

const storeProfile = create((set) => ({
    user: null,
    loading: false,
    clearUser: () => set({ user: null }),
    profile: async () => {
        set({ loading: true });
        try {
            const url = `${import.meta.env.VITE_BACKEND_URL}/perfil`;
            const respuesta = await axios.get(url, getAuthHeaders());
            set({ user: respuesta.data, loading: false });
        } catch (error) {
            console.error("Error al obtener el perfil:", error);
            set({ user: null, loading: false });
        }
    },
}));

export default storeProfile;