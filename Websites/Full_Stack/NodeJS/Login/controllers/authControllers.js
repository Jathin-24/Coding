const User = require('../models/user')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

exports.signup = async(req,res) => {
    const { username, password, role } = req.body;
    try{
        const existingUser = await User.findOne({username})
        if (existingUser) return res.status(400).json({message:'User already exist'})
        const hashpassword = await bcrypt.hash(password,10)
        const user = await User.create({username, password: hashpassword, role})    
    }
    catch(err){
            res.status(500).json({err:err.message})
        }
}

exports.login = async(req,res) => {
    const {username, password} = req.body;
    try{
        const user = await User.findOne({username})
        if(!user) return res.status(400).json({message: "User Not Found"})
        const isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch) return res.status(400).json({message: "Incorrect Password"})
        const token = jwt.sign({userId: user._id, role: user.role}, process.env.JWT_SECRET,{expiresIn: "1h"})
        res.json({message: 'Login Successful'})
    }
    catch(err){
            res.status(500).json({err:err.message})
    }
}