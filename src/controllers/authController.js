const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const generateToken = (user) => {
    return jwt.sign ({
        userId: user.id,
        email: user.email,
        role: user.role
    }, 
    process.env.JWT_SECRET, { expiresIn: '1d'
    })
}

const register=async (req, res) => {
    try{
        const { fullName, email, password, role } = req.body; 
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName,
            email,
            password: hashedPassword,
            role: role || 'patient'
        })

        const token = generateToken(user);
        return res.status(201).json({ message: 'Usuario registrado exitosamente', 
            user:user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role
        });

    } catch (error) {
        return res.status(500).json({ message: 'Error al registrar el usuario', error: error.message });
    }
} 

const login = async (req, res) => {
        try{
        const { email, password } = req.body;

        //validacion
        if (!email || !password) {
            return res.status(400).json({ message: 'Email y contraseña son requeridos' });
        } 

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'Credenciales invalidas' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Credenciales invalidas' });
        }

        const token = generateToken(user);
        return res.status(200).json({ message: 'Inicio de sesion exitoso',token,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        })


        
    } catch (error) {
        return res.status(500).json({ message: 'Error al iniciar sesion', error: error.message });
    }
} 

const profile = async (req, res) => {
    return res.status(200).json({
        user: {
            id: req.user.id,    
            fullName: req.user.fullName,
            email: req.user.email,
            role: req.user.role
        }
    })
} 

module.exports = {
    register,
    login,
    profile
}