const User = require("./user")
const Appointment = require("./appointment")

User.hasMany(Appointment, { 
    foreignKey: "userId",
    as: "appointment" 
});

Appointment.belongsTo(User, { 
    foreignKey: "userId",
    as: "user"
});

module.exports = {
    User,
    Appointment
};
