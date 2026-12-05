const http = require('http')

const server = http.createServer((req,res) => {
     const style = `
     <style>

     body {
        font-family: Arial, sans-serif;
        background: #f4f4f4;
        margin: 0;
        padding: 0;
        text-align: center;
      }
        nav{
        display:flex;
        align-items:flex-start;
        }
     </style>
     `;
     if(req.url == '/')
     {
          res.writeHead(200, {'content-type': 'text/html'})
          res.end(`
                    ${style}
                    <div class="container">
                         <h1>Welcome to My Portfolio</h1>
                         <div class="nav">
                              <a href="/">Home</a>
                              <a href="/about">About</a>
                              <a href="/project">Projects</a>
                         </div>
                         <p>This is a simple portfolio made using Node.js</p>
                    </div>
                    `)
     }
     else if(req.url == '/about')
     {
          res.writeHead(200, {'content-type': 'text/html'})
          res.end(`
               ${style}
               <div class="container">
                    <h1>About Me</h1>
                    <p>Hello everyone, my name is <strong>Bhanu</strong> and I am a programmer with vast knowledge in various fields.</p>
                    <a href="/">Go To Home</a>
               </div>
               `)
     }
     else if(req.url == '/project')
     {
          res.writeHead(200, {'content-type': 'text/html'})
          res.end(`
               ${style}
               <div class = "container">
                    <h2>Projects</h2>
                         <li>Project 1</li>
                         <li>Project 2</li>
                         <li>Project 3</li>
                         <li>Project 4</li>
               </div>
               `)
     }
     else
     {
          res.writeHead(404, {'content-type': 'text/html'})
          res.end('<h1>Error page</h1>')
     }
})

server.listen(3000, () => {
console.log('http://localhost:3000/')
})