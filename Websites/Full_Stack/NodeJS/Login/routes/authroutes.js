const express = require('express')
const router = express.Router()
const {signup, login} = require('../controllers/authControllers')
const {verifyToken, authorizeRoles} = require('../middleware/auth_middleware')

router.post('/signup', signup)
router.post('/login', login)

router.get('/admindashboard', verifyToken, authorizeRoles('admin'), (req, res) => {
    res.send(`Hello I am admin ${req.user.userId}`)
})

router.get('/admindashboard', verifyToken, authorizeRoles('user', 'admin'), (req, res) => {
    res.send(`Hello I am user ${req.user.userId}`)
})

module.exports = router