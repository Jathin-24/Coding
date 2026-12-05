const express = require('express')
const router = express.Router();
const Expense = require('../models/Expense')

router.post('/', async (req, res) => {
    try {
        const newExpense = new Expense(req.body);
        const saved = await newExpense.save();
        res.status(201).json(saved);
    }
    catch(err) {
        res.status(400).json({error: err.message})
    }

});

router.get('/', async (req, res) => {
    try {
        const expenses = await Expense.find();
        res.json(expenses);
    }
    catch(err) {
        res.status(500).json({error: err.message});
    }
})

module.exports = router