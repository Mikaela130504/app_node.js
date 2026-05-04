const {DataTypes}=require("sequelize");
const sequelize = require("../config/database");
const Appointment = sequelize.define("Appointment",
    {
        id: { 
            type: DataTypes.INTEGER, 
            autoIncrement: true, 
            primaryKey: true 
        },
        speciality:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        doctorName:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        appointmentDate:{
            type: DataTypes.DATE,
            allowNull: false,
        },
        reason:{
            type: DataTypes.TEXT,
            allowNull: true,
        },
        status:{
            type: DataTypes.ENUM("pending", "confirmed", "cancelled"),
            defaultValue: "pending"
        }

    },{
        tableName: "appointments",
        timestamps: true,
    }
)

module.exports = Appointment;