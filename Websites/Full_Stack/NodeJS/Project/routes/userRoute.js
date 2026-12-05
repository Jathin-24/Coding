const express = require('express')
const router = express.Router()
const User = require('../models/user')

router.post('/add', async (req, res) => {
    try{
        const user = new User(req.body)
        const savedUser = await User.save()
        res.status(201).json(savedUser)
    }
    catch(err){
        res.status(400).json({error: err.message})
    }
})
router.get('/h', (req, res) => {
    res.send(`<h1>hello</h1>`)

})


module.exports = router