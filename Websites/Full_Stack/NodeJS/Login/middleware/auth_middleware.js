const JWT = require('jsonwebtoken')
exports.verifyToken = (req, res, next) =>{
    const authHeader = req.headers.authorization
    if(!authHeader) return res.status(401).json({message: 'Authorization header is missing'});
    const token = authHeader.split(' ')[1];
    try{
        const decoded = JWT.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        console.error(err);
    return res.status(401).json({message: 'Invalid token'})
    }
}

exports.authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if(!req.user || !roles.includes(req.user.role)){
            return res.status(403).json({message: 'Access Denied'});
        }
        next();
    }
}