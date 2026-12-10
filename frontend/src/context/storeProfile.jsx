import { create } from "zustand"
import axios from "axios"

const storeProfile = create(
    set => ({
        user: null,
        clearUser: () => set({user:null}),
        profile:async()=>{
            try {
                const url = `${import.meta.env.VITE_BACKEND_URL}/perfil`
                const respuesta = await axios.get(url)
                set({user: respuesta.data})
            } catch (error) {
                console.log(error)
            }
        }
    })
)

export default storeProfile