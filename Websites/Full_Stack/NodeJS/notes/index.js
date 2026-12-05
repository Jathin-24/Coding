const http = require('http');
const fs = require('fs');
const filepath = './notes.json';

function loadNotes() {
    if (fs.existsSync(filepath)) {
        const data = fs.readFileSync(filepath, 'utf-8');
        try { return data.trim() ? JSON.parse(data) : []; } catch { return []; }
    }
    return [];
}

function saveNotes(notes) {
    fs.writeFileSync(filepath, JSON.stringify(notes, null, 2));
}

const server = http.createServer((req, res) => {
    if (req.method === 'GET') {
        const notes = loadNotes();
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`
            <h1>Notes</h1>
            <ul>
                ${notes.map(n => `<li>${n}</li>`).join('')}
            </ul>
            <form method="POST">
                <input name="note" required>
                <button>Add Note</button>
            </form>
        `);
    } else if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            const params = new URLSearchParams(body);
            const note = params.get('note');
            if (note) {
                const notes = loadNotes();
                notes.push(note);
                saveNotes(notes);
            }
            res.writeHead(302, { Location: '/' });
            res.end();
        });
    }
});

server.listen(3000, () => {
    console.log('Go to http://localhost:3000/');
});