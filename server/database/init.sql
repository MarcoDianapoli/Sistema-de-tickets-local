-- Script para actualizar la base de datos actual de Tickets a Ticketspro

-- 1. Añadir nombre completo a los usuarios
ALTER TABLE `cctuser` ADD COLUMN `nombre` VARCHAR(100) DEFAULT NULL AFTER `user_name`;

-- Opcional: Actualizar las contraseñas actuales de texto plano a hashes de bcrypt (se manejará en el código/registro, por ahora las leeremos como plain si no están hasheadas)

-- 2. Añadir columnas nuevas a la tabla de tickets (datos)
ALTER TABLE `datos` ADD COLUMN `tentativa_cierre` DATETIME NULL DEFAULT NULL AFTER `fecha_ter`;
ALTER TABLE `datos` ADD COLUMN `motivo_retraso` TEXT NULL DEFAULT NULL AFTER `tentativa_cierre`;
ALTER TABLE `datos` ADD COLUMN `tiempo_toma_minutos` INT NULL DEFAULT NULL AFTER `motivo_retraso`;
ALTER TABLE `datos` ADD COLUMN `tiempo_cierre_minutos` INT NULL DEFAULT NULL AFTER `tiempo_toma_minutos`;

-- 3. Crear tabla de comentarios para el chat en tiempo real
CREATE TABLE IF NOT EXISTS `comentarios` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ticket_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `comentario` TEXT NOT NULL,
  `fecha_creacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`ticket_id`) REFERENCES `datos`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci;

