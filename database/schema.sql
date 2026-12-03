
USE StickerShopFinal;

-- 1. Datos personales de los clientes
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    edad TINYINT UNSIGNED,
    correo VARCHAR(150) UNIQUE,
    telefono VARCHAR(25),
    foto_rostro VARCHAR(255),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 2. Información médica de emergencia
CREATE TABLE IF NOT EXISTS perfiles_emergencia (
    id_perfil INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL UNIQUE,
    tipo_sangre VARCHAR(10),
    alergias TEXT,
    enfermedades TEXT,
    medicamentos TEXT,
    observaciones TEXT,
    token_qr CHAR(64) UNIQUE,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (id_cliente)
        REFERENCES clientes(id_cliente)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 3. Contactos de emergencia
CREATE TABLE IF NOT EXISTS contactos_emergencia (
    id_contacto INT AUTO_INCREMENT PRIMARY KEY,
    id_perfil INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    parentesco VARCHAR(50),
    telefono VARCHAR(25) NOT NULL,

    FOREIGN KEY (id_perfil)
        REFERENCES perfiles_emergencia(id_perfil)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
