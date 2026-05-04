const express = require('express');
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient
} = require("../controllers/patientController");

router.use(authMiddleware);

router.get('/', getPatients);
router.get('/:id', getPatient);
router.post('/', createPatient);
router.put('/:id', updatePatient);
router.delete('/:id', deletePatient);

module.exports = router;
