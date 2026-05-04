const {Appointment, User} = require('../models')
const createAppoiment = async (req, res) => {
    try {
        const { specialty, doctorName, appointmentDate, reason } = req.body;

        if (!specialty || !doctorName || !appointmentDate || !reason) {
            return res.status(400).json({ message: 'specialty, doctorName, appointmentDate, reason, Todos los campos son requeridos' });
        }

        const appointment = await Appointment.create({
            specialty,
            doctorName,
            appointmentDate,
            reason,
            userId: req.user.id
        })
        
        return res.status(201).json({ message: 'Cita creada exitosamente', appointment });

    } catch (error) {
        res.status(500).json({ message: 'Error al crear la cita', error: error.message });
    }

} 
const getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            where: { userId: req.user.id },
            include: [{ model: User, attributes: ['name', 'email'] }]
        });
        res.json(appointments);
    } catch (error) {       
       res.status(500).json({ message: 'Error al obtener las citas', error: error.message });
    }
} 
const updateAppoiment = async (req, res) => {
    try {
        const { id } = req.params;
        const { specialty, doctorName, appointmentDate, reason } = req.body;        
    }catch (error) {
        res.status(500).json({ message: 'Error al actualizar la cita', error: error.message });
    }
}
const deleteAppoiment = async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await Appointment.findOne({ where: { id, userId: req.user.id } });
        if (!appointment) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }
        await appointment.destroy();
        res.json({ message: 'Cita eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar la cita', error: error.message });
    }
}

module.exports = {
    createAppoiment, 
    getAppointments,
    updateAppoiment,
    deleteAppoiment
}