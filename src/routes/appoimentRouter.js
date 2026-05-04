const express = require('express');
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware")
const { createAppoiment } = require('../controllers/appoimentController');
const { getAppointments } = require('../controllers/appoimentController');
const { updateAppoiment } = require('../controllers/appoimentController');
const { deleteAppoiment } = require('../controllers/appoimentController');

router.use(authMiddleware);

router.post('/', createAppoiment);
router.get('/', getAppointments);
router.put('/', updateAppoiment);
router.delete('/', deleteAppoiment);
//get
//delete
//update

module.exports = router;