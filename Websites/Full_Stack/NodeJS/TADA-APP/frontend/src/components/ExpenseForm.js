const { useState } = require("react");

const ExpenseForm = ({onAdd}) => {
    const [form, setForm] = useState({
        date: '', description: '', amount: '',type: 'TA'
    });

    const handleChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value})
    };

    const handleSubmit = async e => {
        e.preventDefault();
        const res = await axios.post('http://localhost:5000/api/expenses',form)
        onAdd(res.data);
        setForm({date: '', description: '', amount:'',type:'TA'})
    };

    return(
        <form onSubmit={handleSubmit}>
            <input name="date" value{form.date} onChange={handleChange} placeh></input>
        </form>
    )
}

export default ExpenseForm
