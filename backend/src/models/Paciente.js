import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import { randomBytes } from 'node:crypto'

const { Schema, model } = mongoose

const pacienteSchema = new Schema({
    nombrePropietario:{
        type:String,
        required:true,
        trim:true
    },
    cedulaPropietario:{
        type:String,
        required:true,
        trim:true
    },
    emailPropietario:{
        type:String,
        required:true,
        trim:true,
        unique: true
    },
    passwordPropietario:{
        type:String,
        required:true
    },
    celularPropietario:{
        type:String,
        required:true,
        trim:true
    },
    nombreMascota:{
        type:String,
        required:true,
        trim:true
    },
    avatarMascota:{
        type:String,
        trim:true
    },
    avatarMascotaID:{
        type:String,
        trim:true
    },
    avatarMascotaIA:{
        type:String,
        trim:true
    },
    tipoMascota:{
        type:String,
        required:true,
        trim:true
    },
    fechaNacimientoMascota:{
        type:Date,
        required:true,
        trim:true
    },
    detalleMascota:{
        type:String,
        required:true,
        trim:true
    },
    fechaIngresoMascota:{
        type:Date,
        required:true,
        trim:true,
        default:Date.now
    },
    salidaMascota:{
        type:Date,
        trim:true,
        default:null
    },
    estadoMascota:{
        type:Boolean,
        default:true
    },
    rol:{
        type:String,
        default:"paciente"
    },
    veterinario:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Veterinario'
    }
},{
    timestamps:true
})

// Metodo para cifrar la contraseña
pacienteSchema.methods.encryptPassword = async function (passwordUser) {
    const salt = await bcrypt.genSalt(10)
    const passwordEncrypt = await bcrypt.hash(passwordUser, salt)
    return passwordEncrypt
}

// Metodo para verificar si el password es el mismo que la BD
pacienteSchema.methods.matchPassword = async function (passwordUser) {
    const response = await bcrypt.compare(passwordUser, this.password)
    return response
}

// Metodo para crear un token (OTP) para el correo no JWT
pacienteSchema.methods.createToken = function () {
    const tokenGenerado = randomBytes(2).toString('hex').toUpperCase()
    this.token = tokenGenerado
    return tokenGenerado
}

export default model('Paciente', pacienteSchema)