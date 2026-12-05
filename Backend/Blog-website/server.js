require("dotenv").config();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const express = require("express");
const db = require("better-sqlite3")("ourApp.db");
db.pragma("journal_mode = WAL")

// database setup here
const createTable = db.transaction(() => {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username STRING NOT NULL UNIQUE,
    password STRING NOT NULL 
    )
    `
  ).run();
});

createTable();

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(function(req, res, next ) {
  res.locals.errors = [];
  
  next();
})

app.get("/", (req, res) => {
  res.render("homepage");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/register", (req, res) => {
    const errors = [];

    if(typeof req.body.username !== "string"){
        req.body.username = "";
    }

    if(typeof req.body.password !== "string"){
        req.body.password = "";
    }

    req.body.username = req.body.username.trim();

    if(!req.body.username) errors.push("You need to add a username");
    if(req.body.username && req.body.username.length < 3) errors.push("Username must be at least 3 characters");
    if(req.body.username && req.body.username.length > 10) errors.push("Username cannot exceed 10 characters");
    if(req.body.username && !req.body.username.match(/^[a-zA-Z][a-zA-Z0-9]+$/)) errors.push("Username can only contain letters and numbers");
    
    if(!req.body.password) errors.push("You need to add a password");
    if(req.body.password && req.body.password.length < 8) errors.push("Password must be at least 12 characters");
    if(req.body.password && req.body.password.length > 70) errors.push("Password cannot exceed 70 characters");
    // if(req.body.password && !req.body.password.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)) errors.push("Password must contain at least one uppercase letter, one lowercase letter, and one number");
    
    
    if (errors.length) {
        return res.render("homepage", {errors});
    } 
    
    // save the new user into a database
    const salt = bcrypt.genSaltSync(10);
    req.body.password = bcrypt.hashSync(req.body.password, salt);

    const ourStatement = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)");
    const result = ourStatement.run(req.body.username, req.body.password);

    const lookupStatement = db.prepare("SELECT * FROM user WHERE ROWID = ?");
    const ourUser = lookupStatement.get(result.lastInsertRowid)
    
    // log the user in by giving them a cookie
    const ourTokenValue = jwt.sign({skyColor: "blue", userid: ourUser.id, username : ourUser.username}, process.env.JWTSECRET)

    res.cookie("ourSimpleApp", "supertopsecretvalue", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24
    })
    res.send("Thank You")

});

app.listen(8000);
