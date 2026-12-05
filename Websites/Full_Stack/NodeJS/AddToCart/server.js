const http = require("http");
const fs = require("fs");
const path = require("path");
const cartFile = path.join(__dirname, "./cart.json");

function getCart() {
  if (fs.existsSync(cartFile)) {
    return JSON.parse(fs.readFileSync(cartFile, "utf-8"));
  }
  return [];
}

function saveCart(items) {
  fs.writeFileSync(cartFile, JSON.stringify(items, null, 2));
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
    } else if (req.url === "/cart") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(getCart()));
    } else {
      res.writeHead(404);
      res.end("Not Found");
    }

  } else if (req.method === "POST") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", () => {
      const data = JSON.parse(body);
      const cart = getCart();

      if (req.url === "/add") {
        cart.push({
          name: data.name,
          qty: parseInt(data.qty),
          price: parseFloat(data.price)
        });
        saveCart(cart);
        res.writeHead(200);
        res.end("Item Added");
      } else if (req.url === "/delete") {
        cart.splice(data.index, 1);
        saveCart(cart);
        res.writeHead(200);
        res.end("Item Deleted");
      } else {
        res.writeHead(404);
        res.end("Not Found");
      }
    });
  }
});

server.listen(3000, () => {
  console.log("http://localhost:3000");
});
