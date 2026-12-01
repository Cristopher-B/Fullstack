import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import Veterinario from "../models/Veterinario.js"

const registro = async (req, res) => {
    try {
        // Paso 1
            // Obtener los datos
        const { email, password } = req.body

        // Paso 2
            // Validaciones
        if (Object.values(req.body).includes("")) {
            return res.status(400).json({ msg: "Debe llenar todos los campos" })
        }

            // Verificar si existe el email
        const verificarEmailBD = await Veterinario.findOne({ email })

        if (verificarEmailBD) {
            return res.status(400).json({ msg: "Email ya registrado" })
        }

        // Paso 3

            // Instanciar
        const nuevoVeterinario = new Veterinario(req.body)

            // Cifrar contraseña
        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)

            // Generar token, y enviar un correo
        const token = nuevoVeterinario.createToken()
        await sendMailToRegister(email, token)

            // Guardar en la BD
        await nuevoVeterinario.save()

        // Paso 4

            // Respuesta
        res.status(201).json({ msg: "Revisa tu correo para confirmar tu cuenta" })

    } catch (error) {

        res.status(500).json({ msg: "Error" })
    }
}

// Confirmar cuenta
const confirmarMail = async (req, res) =>{
    try{
        // Paso 1 - Obtener datos
        const {token} = req.params

        // Paso 2 - Validaciones
            // Verificar token 
        const veterinarioBD = await Veterinario.findOne({token})
        if (!veterinarioBD) return res.status(404).json({msg: "Token invalido o cuenta ya confirmada"})
        
        // Paso 3 - Logica
            // Cambiar el token
        veterinarioBD.token = null
            // Cambiar confirmar email
        veterinarioBD.confirmarEmail = true
            // Guardar
        await veterinarioBD.save()

        // Paso 4 - Respuesta
        res.status(200).json({msg: "Cuenta confirmada correctamente"})
            

    }catch(error){
        console.log(error)
    }
}

// Recuperar contraseña
const recuperarPassword = async (req, res) =>{
    try{
        // Paso 1
            // Pedir correo
        const {email} = req.body
        
        // Paso 2
            // Validar que envie un correo
        if (!email) return res.status(404).json({msg: "Debes ingresar un correo"})
            // Validar correo en BD
        const veterinarioBD = await Veterinario.findOne({ email })
        if (!veterinarioBD) return res.status(404).json({msg: "El usuario no se encuentra registrado"})
        
        // Paso 3
            // crear token
        const token = veterinarioBD.createToken()
        veterinarioBD.token = token

            // Enviar correo
        await sendMailToRecoveryPassword(email, token)

            // Guardar en BD
        await veterinarioBD.save()
        
        // Paso 4
        res.status(200).json({msg: "Revisa tu correo electrónico para reestablecer tu contraseña"})

    }catch (error){
        console.log(error)
    }
}

const comprobarTokenPassword = async (req, res) =>{
    try{
        // Paso 1
        const {token} = req.params

        // Paso 2
        const veterinarioBD = await Veterinario.findOne({token})
        if(veterinarioBD?.token !== token) return res.status(404).json({msg: "Lo sentimos, no se puede validar la cuenta"})
        
        // Paso 3

        // Paso 4
        res.status(200).json({msg: "Token confirmado, pudes crear tu nuevo password"})

    }catch (error){
        console.log(error)
    }
}

const crearNuevoPassword = async (req, res) =>{
    try {
        // Paso 1
        const {password, confirmarPassword} = req.body
        const {token} = req.params

        // Paso 2
            // Campos vacios
        if (Object.values(req.body).includes("")) return res.status(404).json({msg: "Ingresa una contraseña"})
            // password es igual a confirmarPassword
        if (password !== confirmarPassword) return res.status(404).json({msg: "Las contraseñas no coinciden"})
            // Token en BD
        const veterinarioBD = await Veterinario.findOne({token})
        if(veterinarioBD?.token !== token) return res.status(404).json({msg: "Token invalido"})
            
        // Paso 3
            // Cambiar token y password en BD
        veterinarioBD.token= null 
        // Cifrar password
        veterinarioBD.password = await veterinarioBD.encryptPassword(password)

        // Guardar en BD
        await veterinarioBD.save()

        // Paso 4
        res.status(200).json({msg: "Contraseña reestablecida"})

    } catch (error){
        console.log(error)
    }
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword
}