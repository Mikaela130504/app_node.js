const express = require('express');
const authRoutes = require("./routes/authRoutes")
const appoimentRoutes = require("./routes/appoimentRouter")
const patientsRoutes = require("./routes/patientsRouter")
const app = express();
app.use(express.json());
app.get("/", (req, res) => {
    res.json({ message: "Bienvenido a la API de gestión de citas médicas, mikaela" });   
});
app.use("/api/auth", authRoutes)
app.use("/api/appointments", require("./routes/appoimentRouter"))
app.use("/api/patients", patientsRoutes)

module.exports = app;


