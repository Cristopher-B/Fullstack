// Requerir modulos
import express from "express"
import dotenv from "dotenv"
import routerVeterinarios from "../src/routes/veterinario_routes.js"
import cors from "cors"

import routerPacientes from "./routes/paciente_routes.js"

import { v2 as cloudinary } from 'cloudinary'

import fileUpload from "express-fileupload"

// Inicializaciones
const app = express()

// Configuraciones

    // Inyectar del archivo .env
dotenv.config()

    // Configuraciones para subida de imagenes
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

app.use(fileUpload({
    useTempFiles: true,
    tempFileDir: './uploads'
}))

// Middlewares
app.use(express.json())
app.use(cors())

// Variables globales
//app.set("port",3000)
app.set("port", process.env.PORT || 3000) // si no hay variable de entorno PORT, usar 3000


// Rutas
app.get("/", (req, res) => res.status(200).json({ msg: "Bienvenido a la API de veterinarios" }))

app.use("/api", routerVeterinarios)

// Agregar a pacientes
app.use("/api", routerPacientes)

// Exportar la instancia de express por medio de app
export default app