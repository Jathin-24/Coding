// const express = require('express')
// const app = express()
// const port = 3000

// app.get('/', (req, res) => {
//     res.send('HELLO GET METHOD')
// })

// app.post('/post', (req, res) => {
//     res.send('Post: Data submitted');
// })

// app.put('/update', (req, res) => {
//     res.send('Put: Data updated');
// })

// app.delete('/delete', (req, res) => {
//     res.send('Delete: Data deleted');
// })

// app.use('/user/:username',(req, res) => {
//     res.send(`User: ${req.params.username}`);
// })

// app.use((req,res) => {
//     res.status(404).send(`jjdjdjdj`)
// })

// app.listen(port, () => {
//     console.log('first')
// })

// const express = require('express')
// const app = express()
// const port = 3000
// const things = require('./things.js')

// app.use('/things', things);
// app.listen(port, () => {
//     console.log(`Server is running on http://localhost:${port}`);
// });

const express = require('express');
const app = express();  

const products = require('./things.js');
app.listen(4000, () => {
  console.log(`Server is running on port 4000 http://localhost:4000`);
});
app.get('/products', (req, res) => {
  res.json(products);
});
app.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
	const product = products.find(p => p.id === id);
  res.json(product)
});