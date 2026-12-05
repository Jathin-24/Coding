const express = require('express')
const mongoose = require('mongoose')
const userRoute = require('./routes/userRoute')
const app = express()

app.use(express.json())

mongoose.connect('mongodb://localhost:27017/userdb')
    .then(() => console.log('Connected Successfully'))
    .catch((err) => console.log(err))

app.use('/users', userRoute)

app.listen(8000, () => {
    console.log('Server running at http://localhost:8000');
})