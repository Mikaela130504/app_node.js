require("dotenv").config({ path: process.env.DOTENV_PATH || ".env" });
const app = require("./app");
const  sequelize  = require("./config/database");
require('./models'); // Asegúrate de requerir los modelos

const PORT = process.env.PORT ?? 3000;

const startServer = async () => {
    const RETRIES = parseInt(process.env.DB_RETRIES) || 5;
    const DELAY_MS = parseInt(process.env.DB_RETRY_DELAY_MS) || 2000;
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (let attempt = 1; attempt <= RETRIES; attempt++) {
        try {
            await sequelize.authenticate();
            console.log("Conexión a la base de datos establecida exitosamente.");
            await sequelize.sync({ alter: true }); // Sincroniza los modelos con la base de datos
            console.log("Modelos sincronizados con la base de datos.");

            app.listen(PORT, () => {
                console.log("Servidor corriendo en el puerto: " + PORT);
            });
            return; // Éxito, salir del bucle
        } catch (error) {
            console.error(`Error al iniciar la base de datos ( intento ${attempt} de ${RETRIES} ):`, error);
            if (attempt < RETRIES) {
                await sleep(DELAY_MS);
                console.log(`Reintentando conexión a la base de datos...`);
                continue;
            } else {
                console.error("No se pudo establecer la conexión con la base de datos. Saliendo.");
                process.exit(1);
            }
        }
    }
} 

startServer();
