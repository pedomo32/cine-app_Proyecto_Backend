const pool = require('../config/database');

class ReservacionesController {
    static async listar(req, res) {
        try {
            const usuario = req.usuario;
            let query = `
                SELECT 
                    r.id_reservacion,
                    r.nombre_cliente,
                    r.estado,
                    r.monto_total,
                    r.fecha_reserva,
                    p.titulo AS pelicula,
                    f.fecha_hora,
                    f.precio,
                    s.nombre AS sala,
                    COUNT(t.id_ticket) AS cantidad_asientos
                FROM reservaciones r
                LEFT JOIN funciones f ON r.id_funcion = f.id
                LEFT JOIN peliculas p ON f.pelicula_id = p.id
                LEFT JOIN salas s ON f.sala_id = s.id
                LEFT JOIN tickets t ON t.id_reservacion = r.id_reservacion
            `;

            if (usuario && usuario.rol.toLowerCase() === 'cliente') {
                query += ` WHERE r.id_usuario = ${pool.escape(usuario.id)}`;
            }

            query += ` GROUP BY r.id_reservacion ORDER BY r.fecha_reserva DESC`;

            const [reservaciones] = await pool.query(query);
            res.render('reservaciones/index', { reservaciones, usuario });
        } catch (error) {
            console.error("Error al listar reservaciones:", error);
            res.status(500).send("Error interno al cargar reservaciones: " + error.message);
        }
    }

    static async mostrarCrear(req, res) {
        try {
            const [funciones] = await pool.query(`
                SELECT f.id, p.titulo, f.fecha_hora, f.precio, s.nombre AS sala
                FROM funciones f
                JOIN peliculas p ON f.pelicula_id = p.id
                JOIN salas s ON f.sala_id = s.id
                ORDER BY f.fecha_hora ASC
            `);
            res.render('reservaciones/nuevo', { funciones, error: null });
        } catch (error) {
            res.status(500).send("Error al cargar funciones: " + error.message);
        }
    }

    static async agregar(req, res) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const { nombre_cliente, id_funcion, numero_asientos } = req.body;
            const usuario_id = req.usuario ? req.usuario.id : null;

            const [funcionRow] = await connection.query('SELECT precio FROM funciones WHERE id = ?', [id_funcion]);
            if (funcionRow.length === 0) {
                await connection.rollback();
                return res.status(400).send("La función seleccionada no existe.");
            }

            const precioUnitario = parseFloat(funcionRow[0].precio || 0);
            const cantidad = parseInt(numero_asientos, 10) || 1;
            const totalPagar = cantidad * precioUnitario;
            const clienteFinal = nombre_cliente || (req.usuario ? req.usuario.nombre : 'Cliente General');

            const [resultReserva] = await connection.query(
                `INSERT INTO reservaciones (id_usuario, nombre_cliente, estado, monto_total, id_funcion) 
                 VALUES (?, ?, 'pendiente', ?, ?)`,
                [usuario_id, clienteFinal, totalPagar, id_funcion]
            );

            const id_reservacion = resultReserva.insertId;

            for (let i = 0; i < cantidad; i++) {
                await connection.query(
                    `INSERT INTO tickets (id_funcion, id_reservacion, asiento, precio, estado) 
                     VALUES (?, ?, ?, ?, 'reservado')`,
                    [id_funcion, id_reservacion, 'S/N', precioUnitario]
                );
            }

            await connection.commit();
            res.redirect('/reservaciones');
        } catch (error) {
            await connection.rollback();
            console.error("Error al crear reservación:", error);
            res.status(500).send("Error al procesar la reservación: " + error.message);
        } finally {
            connection.release();
        }
    }

    static async mostrarEditar(req, res) {
        try {
            const [rows] = await pool.query(`
                SELECT r.*, COUNT(t.id_ticket) AS cantidad_asientos
                FROM reservaciones r
                LEFT JOIN tickets t ON t.id_reservacion = r.id_reservacion
                WHERE r.id_reservacion = ?
                GROUP BY r.id_reservacion
            `, [req.params.id]);

            if (rows.length === 0) return res.status(404).send("Reservación no encontrada.");

            const [funciones] = await pool.query(`
                SELECT f.id, p.titulo, f.fecha_hora, f.precio, s.nombre AS sala
                FROM funciones f
                JOIN peliculas p ON f.pelicula_id = p.id
                JOIN salas s ON f.sala_id = s.id
                ORDER BY f.fecha_hora ASC
            `);

            res.render('reservaciones/editar', { reservacion: rows[0], funciones, error: null });
        } catch (error) {
            res.status(500).send("Error al cargar la reservación: " + error.message);
        }
    }

    static async editar(req, res) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const { id_funcion, numero_asientos, nombre_cliente } = req.body;
            const id_reservacion = req.params.id;

            const [funcionRow] = await connection.query('SELECT precio FROM funciones WHERE id = ?', [id_funcion]);
            if (funcionRow.length === 0) {
                await connection.rollback();
                return res.status(400).send("La función seleccionada no existe.");
            }

            const precioUnitario = parseFloat(funcionRow[0].precio || 0);
            const cantidad = parseInt(numero_asientos, 10) || 1;
            const totalPagar = cantidad * precioUnitario;

            await connection.query(
                `UPDATE reservaciones SET id_funcion = ?, nombre_cliente = ?, monto_total = ? WHERE id_reservacion = ?`,
                [id_funcion, nombre_cliente, totalPagar, id_reservacion]
            );

            await connection.query('DELETE FROM tickets WHERE id_reservacion = ?', [id_reservacion]);

            for (let i = 0; i < cantidad; i++) {
                await connection.query(
                    `INSERT INTO tickets (id_funcion, id_reservacion, asiento, precio, estado) 
                     VALUES (?, ?, ?, ?, 'reservado')`,
                    [id_funcion, id_reservacion, 'S/N', precioUnitario]
                );
            }

            await connection.commit();
            res.redirect('/reservaciones');
        } catch (error) {
            await connection.rollback();
            console.error("Error al editar reservación:", error);
            res.status(500).send("Error al actualizar la reservación: " + error.message);
        } finally {
            connection.release();
        }
    }

    static async cobrar(req, res) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const { id } = req.params;

            const [reserva] = await connection.query('SELECT * FROM reservaciones WHERE id_reservacion = ?', [id]);
            if (reserva.length === 0) {
                await connection.rollback();
                return res.status(404).send("Reservación no encontrada.");
            }

            const r = reserva[0];

            if (r.estado === 'completada') {
                await connection.rollback();
                return res.status(400).send("Esta reservación ya fue cobrada.");
            }

            const [tickets] = await connection.query('SELECT COUNT(*) AS total FROM tickets WHERE id_reservacion = ?', [id]);
            const cantidadBoletas = tickets[0].total || 1;
            const usuario_id = req.usuario ? req.usuario.id : (r.id_usuario || 1);

            const [resultVenta] = await connection.query(
                `INSERT INTO ventas (usuario_id, funcion_id, cantidad_boletas, total_pago) 
                 VALUES (?, ?, ?, ?)`,
                [usuario_id, r.id_funcion, cantidadBoletas, r.monto_total]
            );

            const id_venta_generada = resultVenta.insertId;

            await connection.query("UPDATE reservaciones SET estado = 'completada' WHERE id_reservacion = ?", [id]);

            await connection.query(
                "UPDATE tickets SET id_venta = ?, estado = 'vendido' WHERE id_reservacion = ?", 
                [id_venta_generada, id]
            );

            await connection.commit();
            res.redirect('/ventas');
        } catch (error) {
            await connection.rollback();
            console.error("Error al procesar cobro:", error);
            res.status(500).send("Error al procesar el pago: " + error.message);
        } finally {
            connection.release();
        }
    }

    static async eliminar(req, res) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const { id } = req.params;

            await connection.query('DELETE FROM tickets WHERE id_reservacion = ?', [id]);

            await connection.query('DELETE FROM reservaciones WHERE id_reservacion = ?', [id]);

            await connection.commit();
            res.redirect('/reservaciones');
        } catch (error) {
            await connection.rollback();
            console.error("Error al eliminar la reservación:", error);
            res.status(500).send("Error al eliminar la reservación: " + error.message);
        } finally {
            connection.release();
        }
    }
}

module.exports = ReservacionesController;