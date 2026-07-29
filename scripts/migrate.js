require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function ejecutarMigracion() {
    try {
        const conexion = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true 
        });

        console.log("Iniciando migración de la base de datos...");

        await conexion.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await conexion.query(`USE ${process.env.DB_NAME}`);

        const sqlPath = path.join(__dirname, '../cine_da.sql');
        const sqlQuery = fs.readFileSync(sqlPath, 'utf8');

        await conexion.query(sqlQuery);
        
        console.log("Migración completada con éxito, Tablas, roles y datos iniciales creados.");
        process.exit(0);

    } catch (error) {
        console.error("Error durante la migración:", error);
        process.exit(1);
    }
}

ejecutarMigracion();