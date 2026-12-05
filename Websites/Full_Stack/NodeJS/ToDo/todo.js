const http = require("http");
const fs = require("fs");
const path = require("path");
// const port = 3000;
const tasksFile = path.join(__dirname, "./todo.json");

function getTasks() {
  if (fs.existsSync(tasksFile)) {
    return JSON.parse(fs.readFileSync(tasksFile, "utf-8"));
  }
  return [];
}

function saveTasks(tasks) {
  fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
}

const server = http.createServer((req, res) => {
  if (req.method === "GET") {
    const filePath = req.url === "/" ? "/index.html" : req.url;
    const ext = path.extname(filePath);
    const contentType = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "application/javascript",
    }[ext];

    if (contentType) {
      fs.readFile("./public" + filePath, (err, content) => {
        if (err) {
          res.writeHead(404);
          res.end("Not Found");
        } else {
          res.writeHead(200, { "Content-Type": contentType });
          res.end(content);
        }
      });
    } else if (req.url === "/tasks") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(getTasks()));
    } else {
      res.writeHead(404);
      res.end("Not Found");
    }
  } else if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const data = JSON.parse(body);
      const tasks = getTasks();

      if (req.url === "/add") {
        tasks.push(data.task);
        saveTasks(tasks);
        res.writeHead(200);
        res.end("Added");
      } 
      else if (req.url === "/delete") {
        tasks.splice(data.index, 1);
        saveTasks(tasks);
        res.writeHead(200);
        res.end("Deleted");
      }
      else{
        res.writeHead(404);
        res.end("Error")
      }
    });
  }
});

server.listen(3000, () => {
  console.log("http://localhost:3000");
});
