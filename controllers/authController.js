const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.mostrarLogin = (req, res) => {
    res.render('login', { error: null });
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.render('login', { error: "Debes ingresar tu correo y contraseña." });
        }

        const [usuarios] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
        if (usuarios.length === 0) {
            return res.render('login', { error: "Usuario no encontrado." });
        }

        const usuario = usuarios[0];

        const coinciden = await bcrypt.compare(password, usuario.password);
        
        if (!coinciden) {
            return res.render('login', { error: "Contraseña incorrecta." });
        }

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol, nombre: usuario.nombre },
            process.env.JWT_SECRET,
            { expiresIn: '2h' } 
        );

        res.cookie('jwt', token, { 
            httpOnly: true, 
            maxAge: 2 * 60 * 60 * 1000 
        });

        res.redirect('/');

    } catch (error) {
        console.error(error);
        res.status(500).send("Error interno del servidor");
    }
};

exports.logout = (req, res) => {
    res.clearCookie('jwt');
    res.redirect('/auth/login');
};

exports.mostrarRegistro = (req, res) => {
    res.render('register', { error: null });
};

exports.registrarCliente = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        if (!nombre || !email || !password) {
            return res.render('register', { error: 'Todos los campos son obligatorios.' });
        }

        const [existente] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (existente.length > 0) {
            return res.render('register', { error: 'El correo electrónico ya está registrado.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await pool.query(
            'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, passwordHash, 'Cliente']
        );

        res.redirect('/auth/login?registrado=exito');
    } catch (error) {
        console.error(error);
        res.status(500).send("Error al registrar el usuario");
    }
};