const express = require('express')
const mongoose = require('mongoose');
const cors = require('cors')
const dotenv = require('dotenv')
const expensesRoutes = require('./routes/expenseRoutes')

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/expenses', expenseRoutes);

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected');
        app.listen(process.env.PORT, () => console.log(`server running on port ${process.env.PORT}`)
        );
    })
    .catch(err => console.error('MongoDb Connection error:', err));