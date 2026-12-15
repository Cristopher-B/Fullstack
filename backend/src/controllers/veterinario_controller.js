import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import Veterinario from "../models/Veterinario.js"

import mongoose from "mongoose"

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
const confirmarMail = async (req, res) => {
    try {
        // Paso 1 - Obtener datos
        const { token } = req.params

        // Paso 2 - Validaciones
        // Verificar token 
        const veterinarioBD = await Veterinario.findOne({ token })
        if (!veterinarioBD) return res.status(404).json({ msg: "Token invalido o cuenta ya confirmada" })

        // Paso 3 - Logica
        // Cambiar el token
        veterinarioBD.token = null
        // Cambiar confirmar email
        veterinarioBD.confirmarEmail = true
        // Guardar
        await veterinarioBD.save()

        // Paso 4 - Respuesta
        res.status(200).json({ msg: "Cuenta confirmada correctamente" })


    } catch (error) {
        console.log(error)
    }
}

// Recuperar contraseña
const recuperarPassword = async (req, res) => {
    try {
        // Paso 1: Pedir correo
        const { email } = req.body;

        // Paso 2: Validar que envíe un correo
        if (!email || email.trim() === "") {
            return res.status(400).json({ msg: "Debes ingresar un correo" });
        }

        // Validar correo en BD
        const veterinarioBD = await Veterinario.findOne({ email: email.toLowerCase().trim() });
        if (!veterinarioBD) {
            return res.status(404).json({ msg: "El usuario no se encuentra registrado" });
        }

        // Paso 3: Crear token y guardar antes de enviar el correo
        const token = veterinarioBD.createToken();
        veterinarioBD.token = token;
        await veterinarioBD.save();

        // Enviar correo
        await sendMailToRecoveryPassword(email, token);

        // Paso 4: Responder al cliente
        return res.status(200).json({ msg: "Revisa tu correo electrónico para restablecer tu contraseña" });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Error en el servidor al procesar la solicitud" });
    }
};

const comprobarTokenPassword = async (req, res) => {
    try {
        // Paso 1: Obtener token de los parámetros
        const { token } = req.params;

        // Paso 2: Validar existencia del token y del usuario
        if (!token) {
            return res.status(400).json({ msg: "Token no proporcionado" });
        }

        const veterinarioBD = await Veterinario.findOne({ token });
        if (!veterinarioBD) {
            return res.status(404).json({ msg: "Lo sentimos, el token no es válido o ya expiró" });
        }

        // Paso 4: Confirmar validez
        return res.status(200).json({ msg: "Token confirmado, puedes crear tu nuevo password" });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Error en el servidor al comprobar el token" });
    }
};

const crearNuevoPassword = async (req, res) => {
    try {
        // Paso 1: Obtener datos del body y params
        const { password, confirmarPassword } = req.body;
        const { token } = req.params;

        // Paso 2: Validar campos vacíos explícitamente
        if (!password || !confirmarPassword || password.trim() === "" || confirmarPassword.trim() === "") {
            return res.status(400).json({ msg: "Todos los campos son obligatorios" });
        }

        // Validar coincidencia de contraseñas
        if (password !== confirmarPassword) {
            return res.status(400).json({ msg: "Las contraseñas no coinciden" });
        }

        // Validar token en BD
        if (!token) {
            return res.status(400).json({ msg: "Token no proporcionado" });
        }

        const veterinarioBD = await Veterinario.findOne({ token });
        if (!veterinarioBD) {
            return res.status(404).json({ msg: "Token inválido o expirado" });
        }

        // Paso 3: Invalidar token, cifrar nuevo password y guardar
        veterinarioBD.token = null;
        veterinarioBD.password = await veterinarioBD.encryptPassword(password);
        await veterinarioBD.save();

        // Paso 4: Responder al cliente
        return res.status(200).json({ msg: "Contraseña restablecida correctamente" });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Error en el servidor al cambiar la contraseña" });
    }
};

const login = async (req, res) => {
    try {
        // Paso 1
        const { email, password } = req.body

        // Paso 2

        // Campos vacios
        if (Object.values(req.body).includes("")) {
            return res.status(400).json({ msg: "Debe llenar todos los campos" })
        }

        // Correo en la base de datos
        const veterinarioBD = await Veterinario.findOne({ email })
        if (!veterinarioBD) {
            return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        }

        // Comprobar que este verificado el correo
        if (!veterinarioBD.confirmarEmail) {
            return res.status(403).json({ msg: "Debes verificar tu cuenta antes de iniciar sesion" })
        }

        // La contraseña coincide
        const verificarPassword = await veterinarioBD.matchPassword(password)
        if (!verificarPassword) {
            return res.status(401).json({ msg: "El password no es correcto" })
        }

        // Paso 3
        const { nombre, apellido, direccion, telefono, _id, rol } = veterinarioBD

        const token = crearTokenJWT(veterinarioBD._id, veterinarioBD.rol)

        // Paso 4
        res.status(200).json({
            token,
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email: veterinarioBD.email
        })

    } catch (error) {
        res.status(500).json({ msg: `Error en el servidor - ${error}` })
    }
}

// Mostrar el perfil
const perfil = (req, res) => {
    try {
        // Paso 1
        // Paso 2
        // Paso 3
        const { token, confirmarEmail, createAt, updateAt, __v, ...datosPerfil } = req.veterinarioHeader
        // Paso 4
        res.status(200).json(datosPerfil)

    } catch (error) {
        res.status(500).json({ msg: `Error en el servidor - ${error}` })
    }
}

// Actualizar el perfil
const actualizarPerfil = async (req, res) => {
    try {
        // Paso 1
        const { id } = req.params

        const { nombre, apellido, direccion, celular, email } = req.body
        // Paso 2
        // Coincida el id y sea valido
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ msg: `ID invalido: ${id}` }) }

        // Funcion que da el usuario de la BD o undefined
        const veterinarioBD = await Veterinario.findById(id)
        if (!veterinarioBD) { return res.status(404).json({ msg: `No existe el veterinario con ID: ${id}` }) }

        // Campos vacios
        if (Object.values(req.body).includes("")) {
            return res.status(400).json({ msg: "Debe llenar todos los campos" })
        }

        // Validar el correo
        if (veterinarioBD.email !== email) {
            const emailExistente = await Veterinario.findOne({ email })
            if (emailExistente) {
                return res.status(400).json({ msg: `Ya existe un correo registrado` })
            }
        }

        // Paso 3
        // Si lo ingresado en nombre es nulo o undefined, le asigna el nombre que ya estaba guardado
        veterinarioBD.nombre = nombre ?? veterinarioBD.nombre
        veterinarioBD.apellido = apellido ?? veterinarioBD.apellido
        veterinarioBD.direccion = direccion ?? veterinarioBD.direccion
        veterinarioBD.celular = celular ?? veterinarioBD.celular
        veterinarioBD.email = email ?? veterinarioBD.email

        // Guardar
        await veterinarioBD.save()


        // Paso 4
        res.status(200).json(veterinarioBD)

    } catch (error) {
        res.status(500).json({ msg: `Error en el servidor - ${error}` })
    }
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil,
    actualizarPerfil
}