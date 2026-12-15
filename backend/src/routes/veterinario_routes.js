import {Router} from 'express'
import {registro, confirmarMail, recuperarPassword, comprobarTokenPassword, crearNuevoPassword, login, perfil, actualizarPerfil} from '../controllers/veterinario_controller.js'
import { verificarTokenJWT } from '../middlewares/JWT.js'

const router = Router()

// Rutas públicas
router.post('/registro',registro)

router.get('/confirmar/:token', confirmarMail)
    //http://localhost:3000/api/confirmar/1234

router.post('/recuperarpassword', recuperarPassword)

router.get('/recuperarpassword/:token', comprobarTokenPassword)

router.post('/nuevopassword/:token', crearNuevoPassword)

// Ruta intermedia    
    // Ruta al login
router.post('/veterinario/login', login)

// Rutas privadas

    // Ruta al perfil
router.get('/perfil', verificarTokenJWT,perfil)

    // Actualizar perfil
router.put('/actualizarperfil/:id', verificarTokenJWT, actualizarPerfil)

export default router