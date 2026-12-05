const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(
    "mongodb://23jr1a05a4_db_user:96oSC797c8hfugSm@ac-bwqg0ty-shard-00-00.capnaog.mongodb.net:27017,ac-bwqg0ty-shard-00-01.capnaog.mongodb.net:27017,ac-bwqg0ty-shard-00-02.capnaog.mongodb.net:27017/?ssl=true&replicaSet=atlas-32xoea-shard-0&authSource=admin&appName=backend",
  );

  console.log("DB connected");
}

module.exports = connectDB;
