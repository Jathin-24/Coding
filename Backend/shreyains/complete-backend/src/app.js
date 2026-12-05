const express = require("express");
const noteModel = require("./models/note.model");

const app = express();

app.use(express.json());

/*

POST   : /api/notes (title,description)

GET    : /api/notes

GET    : /api/notes/:id

PATCH    : /api/notes/:id

DELETE : /api/notes/:id

*/

app.post("/notes", async (req, res) => {
  const data = req.body;

  await noteModel.create({
    title: data.title,
    description: data.description,
  });

  res.status(201).json({
    message: "note created successfully",
  });
});

app.get("/notes", async (req, res) => {
  const notes = await noteModel.find();

  res.status(200).json({
    message: "notes fetched successfully",
    data: notes,
  });
});

app.delete("/notes/:id", async (req, res) => {
  const id = req.params.id;

  await noteModel.findOneAndDelete({
    _id: id,
  });

  res.status(201).json({
    message: "note deleted successfully",
  });
});

app.patch("/notes/:id", async (req, res) => {
  const id = req.params.id;
  const description = req.body.description;

  await noteModel.findOneAndUpdate({ _id: id }, { description: description });

  res.status(200).json({
    message: "note updated successfully",
  });
});


module.exports = app;
