const mongoose = require('mongoose')

async function connectDB() {

    await mongoose.connect("mongodb+srv://23jr1a05a4_db_user:cPQQINRuPvj6tUZ6@backend.vued63k.mongodb.net/?appName=backend")

    console.log("Database connected successfully");
}

module.exports = connectDB;
