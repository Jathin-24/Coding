const fs = require('fs');
const readline = require('readline-sync');
const filepath = './todo.json'; // Use string path

// Load tasks
function loadTodo() {
    if (fs.existsSync(filepath)) {
        const data = fs.readFileSync(filepath, 'utf8');
        return JSON.parse(data);
    }
    return [];
}

// Save tasks
function saveTodos(todos) {
    fs.writeFileSync(filepath, JSON.stringify(todos, null, 2));
}

// Display menu
function menu() {
    console.log('\n TODO LIST MENU');
    console.log('1. View Task');
    console.log('2. Add Task');
    console.log('3. Delete Task');
    console.log('4. Exit');
}

// View tasks
function viewTasks(todos) {
    console.log('\nYour tasks are:');
    if (todos.length === 0) {
        console.log('No tasks are added.');
    } else {
        todos.forEach((task, index) => {
            console.log(`${index + 1}. ${task}`);
        });
    }
}

// Add task
function addTask(todos) {
    const newTask = readline.question('Enter a new task: ');
    todos.push(newTask);
    saveTodos(todos);
    console.log(`Task added successfully! ${newTask}`);
}

// Delete task
function deleteTask(todos) {
    const index = parseInt(readline.question('Enter the task number to delete: '), 10);
    if (!isNaN(index) && index > 0 && index <= todos.length) {
        const deletedTask = todos.splice(index - 1, 1);
        saveTodos(todos);
        console.log(`Task deleted successfully: ${deletedTask}`);
    } else {
        console.log('Invalid task number.');
    }
}

// Main loop
function run() {
    let todos = loadTodo();
    while (true) {
        menu();
        const choice = readline.question('Enter your choice: ');
        if (choice === '1') {
            viewTasks(todos);
        } else if (choice === '2') {
            addTask(todos);
        } else if (choice === '3') {
            deleteTask(todos);
        } else if (choice === '4') {
            console.log('Exiting the application.');
            break;
        } else {
            console.log('Invalid choice, please try again.');
        }
    }
}

run();