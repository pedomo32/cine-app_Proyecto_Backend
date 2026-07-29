-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 29-07-2026 a las 03:52:56
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `cine_da`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `funciones`
--

CREATE TABLE `funciones` (
  `id` int(11) NOT NULL,
  `pelicula_id` int(11) NOT NULL,
  `sala_id` int(11) NOT NULL,
  `fecha_hora` datetime NOT NULL,
  `precio` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `funciones`
--

INSERT INTO `funciones` (`id`, `pelicula_id`, `sala_id`, `fecha_hora`, `precio`) VALUES
(1, 1, 1, '2026-06-25 18:30:00', 5.50),
(2, 1, 2, '2026-06-25 21:15:00', 7.00),
(3, 2, 1, '2026-06-26 15:00:00', 5.50),
(4, 3, 3, '2026-06-26 14:00:00', 12.00),
(5, 4, 2, '2026-06-26 23:00:00', 7.00),
(6, 5, 3, '2026-06-27 20:00:00', 12.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `peliculas`
--

CREATE TABLE `peliculas` (
  `id` int(11) NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `genero` varchar(100) NOT NULL,
  `duracion` int(11) NOT NULL,
  `imagen` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `peliculas`
--

INSERT INTO `peliculas` (`id`, `titulo`, `genero`, `duracion`, `imagen`) VALUES
(1, 'Spider-Man: No Way Home', 'Acción/Ciencia Ficción', 148, '/public/images/uploads/1784775309005-283227025.jpg'),
(2, 'Interestelar', 'Ciencia Ficción/Drama', 169, '/public/images/uploads/1784775517052-27548819.jpg'),
(3, 'Shrek 2', 'Animación/Comedia', 93, '/public/images/uploads/1784775360833-545341831.jpg'),
(4, 'El Conjuro', 'Terror', 112, '/public/images/uploads/1784775503004-893298570.jpg'),
(5, 'Dune', 'Ciencia Ficción/Aventura', 155, '/public/images/uploads/1784775379035-507575279.jpg'),
(6, 'Toy Story', 'Animación/Familiar', 81, '/public/images/uploads/1784775387645-746893432.jpg'),
(7, 'Misión Imposible', 'Acción/Espionaje', 110, '/public/images/uploads/1784775398078-862158762.webp'),
(8, 'Hoppers: operación casto', 'Animación/Familiar', 105, '/public/images/uploads/1784809905062-499531806.jpg'),
(9, 'Super Mario', 'Animación/Familiar', 92, '/public/images/uploads/1784809978182-109126833.jpg');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reservaciones`
--

CREATE TABLE `reservaciones` (
  `id_reservacion` int(11) NOT NULL,
  `id_usuario` int(11) DEFAULT NULL,
  `nombre_cliente` varchar(150) NOT NULL,
  `estado` enum('pendiente','completada','cancelada') DEFAULT 'pendiente',
  `monto_total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `fecha_reserva` timestamp NOT NULL DEFAULT current_timestamp(),
  `id_funcion` int(11) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reservaciones`
--

INSERT INTO `reservaciones` (`id_reservacion`, `id_usuario`, `nombre_cliente`, `estado`, `monto_total`, `fecha_reserva`, `id_funcion`) VALUES
(12, 1, 'Ángel Admin', 'completada', 21.00, '2026-07-23 05:49:02', 2),
(13, 3, 'Cliente Prueba', 'completada', 7.00, '2026-07-23 05:50:56', 5),
(18, 7, 'Simon Vielma', 'completada', 24.00, '2026-07-23 14:42:16', 6),
(20, 8, 'Angel Graterol', 'completada', 14.00, '2026-07-23 16:19:29', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `salas`
--

CREATE TABLE `salas` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `capacidad` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `salas`
--

INSERT INTO `salas` (`id`, `nombre`, `capacidad`) VALUES
(1, 'Sala 1 - MacroXE 2D', 120),
(2, 'Sala 2 - 3D Digital', 80),
(3, 'Sala 3 - VIP Premium', 45);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tickets`
--

CREATE TABLE `tickets` (
  `id_ticket` int(11) NOT NULL,
  `id_funcion` int(11) NOT NULL,
  `asiento` varchar(10) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `estado` enum('disponible','reservado','vendido') DEFAULT 'disponible',
  `id_reservacion` int(11) DEFAULT NULL,
  `id_venta` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `tickets`
--

INSERT INTO `tickets` (`id_ticket`, `id_funcion`, `asiento`, `precio`, `estado`, `id_reservacion`, `id_venta`) VALUES
(11, 2, 'S/N', 7.00, 'vendido', 12, 6),
(12, 2, 'S/N', 7.00, 'vendido', 12, 6),
(13, 2, 'S/N', 7.00, 'vendido', 12, 6),
(14, 5, 'S/N', 7.00, 'vendido', 13, 7),
(24, 6, 'S/N', 12.00, 'vendido', 18, 8),
(25, 6, 'S/N', 12.00, 'vendido', 18, 8),
(29, 2, 'S/N', 7.00, 'vendido', 20, 9),
(30, 2, 'S/N', 7.00, 'vendido', 20, 9);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('Admin','Empleado','Cliente') NOT NULL DEFAULT 'Cliente',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `password`, `rol`, `creado_en`) VALUES
(1, 'Ángel Admin', 'admin@cine.com', '$2b$10$4prl0egtdCWG2nyY8QvjVuHy0idA5vr2HqQofjlm1mvZH7GOLPRzi', 'Admin', '2026-07-22 23:39:49'),
(2, 'Diego Empleado', 'empleado@cine.com', '$2b$10$PJsKXKwwRJ4yib6E2CTTUODbkazWgjlf1F8vEz63wSNaqOC9228we', 'Empleado', '2026-07-22 23:39:49'),
(3, 'Cliente Prueba', 'cliente@cine.com', '$2b$10$d9TVj8OpC0Bk8DwK7GIyqOsk4lnJ7gYrEN1wZCVzl7mqSKGR1/0Vy', 'Cliente', '2026-07-22 23:39:49'),
(6, 'Diego Mora', 'perdomod231@cine.com', '$2b$10$ID8tCThn0cwg6W36pjM1duaFYcNVPbrxRoVRJglAnplnPrYGJUaWC', 'Cliente', '2026-07-23 05:51:23'),
(7, 'Simon Vielma', 'ElGranVaron@cine.com', '$2b$10$K4KFRd52mkJg1qqbuBkcwOu.Le35mltQpnB37JCoCfYWfvVfmeFIC', 'Cliente', '2026-07-23 14:40:59'),
(8, 'Angel Graterol', 'angel@cine.com', '$2b$10$pruaudPxS7LTPBdXgHtnMOg/AUPjciOWsjKcdelohlbzNqdlG1GCS', 'Cliente', '2026-07-23 16:18:20');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `funcion_id` int(11) NOT NULL,
  `cantidad_boletas` int(11) NOT NULL,
  `total_pago` decimal(10,2) NOT NULL,
  `fecha_venta` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id`, `usuario_id`, `funcion_id`, `cantidad_boletas`, `total_pago`, `fecha_venta`) VALUES
(6, 1, 2, 3, 21.00, '2026-07-23 05:49:11'),
(7, 2, 5, 1, 7.00, '2026-07-23 05:54:01'),
(8, 1, 6, 2, 24.00, '2026-07-23 14:42:53'),
(9, 2, 2, 2, 14.00, '2026-07-23 16:20:30');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `funciones`
--
ALTER TABLE `funciones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pelicula_id` (`pelicula_id`),
  ADD KEY `sala_id` (`sala_id`);

--
-- Indices de la tabla `peliculas`
--
ALTER TABLE `peliculas`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `reservaciones`
--
ALTER TABLE `reservaciones`
  ADD PRIMARY KEY (`id_reservacion`),
  ADD KEY `fk_reservaciones_usuarios` (`id_usuario`);

--
-- Indices de la tabla `tickets`
--
ALTER TABLE `tickets`
  ADD PRIMARY KEY (`id_ticket`),
  ADD KEY `id_funcion` (`id_funcion`),
  ADD KEY `id_reservacion` (`id_reservacion`),
  ADD KEY `id_venta` (`id_venta`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `funcion_id` (`funcion_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `funciones`
--
ALTER TABLE `funciones`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `peliculas`
--
ALTER TABLE `peliculas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `reservaciones`
--
ALTER TABLE `reservaciones`
  MODIFY `id_reservacion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `tickets`
--
ALTER TABLE `tickets`
  MODIFY `id_ticket` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ventas_ibfk_2` FOREIGN KEY (`funcion_id`) REFERENCES `funciones` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
