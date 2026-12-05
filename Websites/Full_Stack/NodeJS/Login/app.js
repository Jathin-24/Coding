const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config()
const authRoutes = require('./routes/authroutes')
const app = express()

app.use(express.json())
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log('Connected'))
    .catch(err => console.log('Error:', err.message))

app.use('/api', authRoutes)
const PORT = process.env.PORT || 5000

app.listen(PORT, () => console.log(`server running at ${PORT}`))