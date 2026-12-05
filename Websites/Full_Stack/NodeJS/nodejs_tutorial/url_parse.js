const url = require('url')

const myURL = 'https://www.jathin.com:8000/pathname?user="jathin&id=1234#section2';

const b = url.parse(myURL,true)

console.log(b)