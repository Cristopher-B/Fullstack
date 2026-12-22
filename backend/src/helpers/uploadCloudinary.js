import { v2 as cloudinary } from 'cloudinary'

import fs from 'fs/promises'

const subirImagenCloudinary = async (filePath, folder = "Pacientes") => {
    const { secure_url, public_id } = await cloudinary.uploader.upload(filePath, { folder })
    await fs.unlink(filePath) // Eliminar del backend 
    return { secure_url, public_id }
}

export default subirImagenCloudinary