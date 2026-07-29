const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    const token = req.cookies.jwt;

    if (!token) {
        return res.redirect('/auth/login');
    }

    try {
        const decodificado = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decodificado; 
        next(); 
    } catch (error) {
        res.clearCookie('jwt');
        return res.status(401).send("<h1>Acceso Denegado: Sesión inválida o expirada.</h1><a href='/auth/login'>Volver al Login</a>");
    }
};

const verificarRol = (rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).send(`
                <div style="text-align: center; padding: 50px; font-family: Arial;">
                    <h1 style="color: red;"> Acceso Restringido </h1>
                    <p>Tu rol de <b>${req.usuario.rol}</b> no tiene permisos para realizar esta acción.</p>
                    <button onclick="window.history.back()">Volver atrás</button>
                </div>
            `);
        }
        next(); 
    };
};

module.exports = { verificarToken, verificarRol };