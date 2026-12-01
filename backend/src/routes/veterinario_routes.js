import {Router} from 'express'
import {registro, confirmarMail, recuperarPassword, comprobarTokenPassword, crearNuevoPassword} from '../controllers/veterinario_controller.js'

const router = Router()

router.post('/registro',registro)

router.get('/confirmar/:token', confirmarMail)
//http://localhost:3000/api/confirmar/1234

router.post('/recuperarpassword', recuperarPassword)

router.get('/recuperarpassword/:token', comprobarTokenPassword)

router.post('/nuevopassword/:token', crearNuevoPassword)

export default router