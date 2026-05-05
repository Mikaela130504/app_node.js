const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Helper: ensure admin access
const ensureAdmin = (req, res) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'No autorizado' });
  }
  return null;
};

// List all patients
const getPatients = async (req, res) => {
  if (ensureAdmin(req, res)) return;
  try {
    const patients = await User.findAll({ where: { role: 'patient' } });
    return res.status(200).json(patients);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener pacientes', error: error.message });
  }
};

// Get a patient by id
const getPatient = async (req, res) => {
  if (ensureAdmin(req, res)) return;
  try {
    const { id } = req.params;
    const patient = await User.findByPk(id);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }
    return res.status(200).json(patient);
  } catch (error) {
    return res.status(500).json({ message: 'Error al obtener el paciente', error: error.message });
  }
};

// Create a new patient
const createPatient = async (req, res) => {
  if (ensureAdmin(req, res)) return;
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'fullName, email y password son requeridos' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, email, password: hashedPassword, role: 'patient' });
    return res.status(201).json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role });
  } catch (error) {
    return res.status(500).json({ message: 'Error al crear el paciente', error: error.message });
  }
};

// Update a patient
const updatePatient = async (req, res) => {
  if (ensureAdmin(req, res)) return;
  try {
    const { id } = req.params;
    const { fullName, email, password } = req.body;
    const patient = await User.findByPk(id);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }
    const updates = {};
    if (fullName) updates.fullName = fullName;
    if (email) updates.email = email;
    if (password) updates.password = await bcrypt.hash(password, 10);
    await patient.update(updates);
    return res.status(200).json({ id: patient.id, fullName: patient.fullName, email: patient.email, role: patient.role });
  } catch (error) {
    return res.status(500).json({ message: 'Error al actualizar el paciente', error: error.message });
  }
};

// Delete a patient
const deletePatient = async (req, res) => {
  if (ensureAdmin(req, res)) return;
  try {
    const { id } = req.params;
    const patient = await User.findByPk(id);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({ message: 'Paciente no encontrado' });
    }
    await patient.destroy();
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Error al eliminar el paciente', error: error.message });
  }
};

module.exports = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
};
