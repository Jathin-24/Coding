// create server

const express = require("express");


const app = express();

app.use(express.json());

const notes = []

app.patch('/notes/:index',(req,res)=>{
    const index = req.params.index;
    const description = req.body.description;

    notes[index].description = description;

    res.status(200).json({
        message: "note successfully updated"
    })
})

app.delete('/notes/:index', (req, res) => {
    const index = req.params.index;

    delete notes[index];

    res.status(200).json({
        message: "note successfully deleted"
    })

})

app.post('/notes', (req, res) => {
    notes.push(req.body);

    res.status(201).json({
        message: "note successfully created"
    })
})


app.get('/notes', (req, res) => {
    res.status(200).json({
        message: "notes fetched successfully",
        notes: notes
    })
})


module.exports = app;