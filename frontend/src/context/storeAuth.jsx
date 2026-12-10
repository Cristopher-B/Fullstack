import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const storeAuth = create(
    // Agregar persistencia para guardar el inicio de sesion aun cuando cambie de páginas
    persist(
        (set) => ({
            token: null,
            rol: null,
            setToken: (token) => set({ token }),
            setRol: (rol) => set({ rol }),
            clearToken: () => set({ token: null })
        }),
        
        // Nombre del item en el storage
        {name: "auth-token"}
    )
)

export default storeAuth