require('dotenv').config();
const express = require('express');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const app = express();
const path = require('path');

app.use('/public', express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(cookieParser()); 

const jwt = require('jsonwebtoken');

app.use((req, res, next) => {
    const token = req.cookies.jwt; 
    
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET); 
            res.locals.usuario = decoded; 
        } catch (err) {
            res.locals.usuario = null;
        }
    } else {
        res.locals.usuario = null;
    }
    next();
});

const authRoutes = require('./routes/auth'); 
const peliculasRoutes = require('./routes/peliculas');
const salasRoutes = require('./routes/salas');
const reservacionesRoutes = require('./routes/reservaciones');
const funcionesRoutes = require('./routes/funciones');
const apiRoutes = require('./routes/api');
const ventasRoutes = require('./routes/ventas');
const empleadosRoutes = require('./routes/empleados');
const usuariosRoutes = require('./routes/usuarios'); // 

app.use('/auth', authRoutes); 
app.use('/peliculas', peliculasRoutes);
app.use('/salas', salasRoutes);
app.use('/reservaciones', reservacionesRoutes);
app.use('/funciones', funcionesRoutes);
app.use('/api', apiRoutes);
app.use('/ventas', ventasRoutes);
app.use('/empleados', empleadosRoutes);
app.use('/usuarios', usuariosRoutes); 

app.get('/', (req, res) => {
    res.render('index');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});