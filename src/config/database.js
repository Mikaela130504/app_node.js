const {Sequelize}= require("sequelize");

const dbHost = process.env.DB_HOST || process.env.DBHOST || 'db';
const dbPort = process.env.DB_PORT || 5432;
const dbName = process.env.DB_NAME || 'medical_db';
const dbUser = process.env.DB_USER || 'postgres';
const dbPassword = process.env.DB_PASSWORD || 'postgres';

console.log("=== DATABASE CONFIG ===");
console.log("DB_HOST:", dbHost);
console.log("DB_PORT:", dbPort);
console.log("DB_NAME:", dbName);
console.log("DB_USER:", dbUser);
console.log("DB_PASSWORD:", dbPassword ? "***" : " (empty)");
console.log("========================");

const sequelize = new Sequelize(
    dbName,
    dbUser,    
    dbPassword,
    {
        host: dbHost,
        port: dbPort,
        dialect: "postgres",
        logging: false
    }    
)

module.exports = sequelize;