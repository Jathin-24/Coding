const fs = require('fs')

fs.writeFileSync('demo.txt', 'Hello Hi')

const data = fs.readFileSync('demo.txt', 'utf-8')
console.log(data)