const fs = require('fs');
const readline = require('readline-sync');
const { exit } = require('process');
const filepath = './notes.json';

// Load notes
function loadNotes() {
    if (fs.existsSync(filepath)) {
        const data = fs.readFileSync(filepath, 'utf-8');
        return JSON.parse(data);
    }
    return [];
}

// Save notes
function saveNotes(notes) {
    fs.writeFileSync(filepath, JSON.stringify(notes, null, 2));
}

// Display menu
function menu() {
    console.log('\n NOTES APP');
    console.log('1. View Notes');
    console.log('2. Add Note');
    console.log('3. Delete Note');
    console.log('4. Exit');
}

// View notes
function viewNotes(notes) {
    console.log('\n Your notes:');
    if (notes.length === 0) {
        console.log('No notes found.');
    } else {
        notes.forEach((note, idx) => {
            console.log(`${idx + 1}. ${note}`);
        });
    }
}

// Add note
function addNote(notes) {
    const note = readline.question('Enter your note: ');
    notes.push(note);
    saveNotes(notes);
    console.log('Note added successfully.');
}

// Delete note
function deleteNote(notes) {
    const index = parseInt(readline.question('Enter the note number to delete: '));
    if (index > 0 && index <= notes.length) {
        const deleted = notes.splice(index - 1, 1);
        saveNotes(notes);
        console.log(`Deleted: ${deleted}`);
    } else {
        console.log('Invalid note number.');
    }
}

// Main loop
function run() {
    let notes = loadNotes();
    while (true) {
        menu();
        const choice = readline.question('Enter a choice: ');
        switch (choice) {
            case '1':
                viewNotes(notes);
                break;
            case '2':
                addNote(notes);
                break;
            case '3':
                deleteNote(notes);
                break;
            case '4':
                exit();
        }
    }
}

run();