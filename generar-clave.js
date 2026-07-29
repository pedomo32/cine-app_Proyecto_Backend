const bcrypt = require('bcrypt');

async function generar() {
    // Escribe aquí la contraseña que tú quieras usar (por ejemplo: "123456")
    const miClaveOriginal = 'Cliente*231'; 
    
    const hashGenerado = await bcrypt.hash(miClaveOriginal, 10);
    console.log("\n========================================================");
    console.log("Tu contraseña original es:", miClaveOriginal);
    console.log("Tu nuevo hash encriptado para la base de datos es:");
    console.log(hashGenerado);
    console.log("========================================================\n");
}

generar();
