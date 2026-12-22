import {Router} from 'express'
import { registrarPaciente, chatbot, generate } from '../controllers/paciente_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

// Rutas publicas
router.post("/chat", chatbot)
router.post("/generate", generate)

router.post('/paciente/registro', verificarTokenJWT,registrarPaciente) // Ruta protegida por que el vet registra pacientes

export default router