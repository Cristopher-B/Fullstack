import sendMail from "../config/nodemailer.js"

// Plantilla del correo de registro
const sendMailToRegister = (userMail, token) => {

    return sendMail(
        userMail,
        "Bienvenido a SMARTVET 🐶 😺",
        `
            <h1>Confirma tu cuenta</h1>
            <p>Hola, haz clic en el siguiente enlace para confirmar tu cuenta:</p>
            <a href="${process.env.URL_FRONTEND}/confirm/${token}">
            Confirmar cuenta
            </a>
            <hr>
            <footer>El equipo de SMARTVET te da la más cordial bienvenida.</footer>
        `
    )
}

// Plantilla para recuperar contraseña
const sendMailToRecoveryPassword = (userMail, token) => {

    return sendMail(
        userMail,
        "Recuperar contraseña",
        `
            <h1>SMARTVET - 🐶 😺</h1>
            <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
            <p>Haz clic aqui para restablecer tu contraseña</p>
            <a href="${process.env.URL_FRONTEND}/reset/${token}">
            Clic para restablecer tu contraseña
            </a>
            <hr>
            <footer>El equipo de SMARTVET te da la más cordial bienvenida.</footer>
        `
    )
}

// Email para enviar al propietario de la mascota
const sendMailToOwner = (userMail, password) => {

    return sendMail(
        userMail,
        "Mascota ingresada correctamente",
        `
            <h1>SMARTVET - 🐶 😺</h1>
            <p>Tu mascota ha sido ingresada correctamente</p>
            <p>Tus credenciales de acceso:</p>
            <p><strong>Contraseña:</strong> ${password}</p>
            <a href="${process.env.URL_BACKEND}login">Iniciar sesión</a>
            <hr>
            <footer>El equipo de SMARTVET te da la más cordial bienvenida.</footer>
        `
    )
}

export {
    sendMailToRegister,
    sendMailToRecoveryPassword,
    sendMailToOwner
}