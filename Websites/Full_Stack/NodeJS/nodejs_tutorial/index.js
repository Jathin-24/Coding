const http = require('http')

const server = http.createServer((req,res) => {
     res.writeHead(200, {'content-type': 'text'})
     res.end("Hello world")
})

server.listen(3000,()=>{
     console.log("http://localhost:3000/")
})