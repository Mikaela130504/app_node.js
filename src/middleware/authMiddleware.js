const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authMiddleware = async (req, res, next) => {
try {
    const authHeader = req.headers.authorization;
    if (!authHeader ){
        return res.status(401).json({ message: 'Token no proporcionado' });
    } 
    const part = authHeader.split(' ');
    if (part.length !== 2 || part[0] !== 'Bearer') {
        return res.status(401).json({ message: 'Formato de token inválido' });
    }
    const token = part[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);
    if (!user) {
        return res.status(401).json({ message: 'Usuario no encontrado' });
    }
    req.user = user;
    next();

}catch (error) {
    return res.status(401).json({ message: 'Token Invalido o expirado' });
}
}

module.exports = authMiddleware;