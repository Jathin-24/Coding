const noteForm = document.getElementById('noteForm');
const noteInput = document.getElementById('noteInput');
const notesList = document.getElementById('notesList');

const API_URL = 'http://localhost:5000/api/notes';

async function fetchNotes() {
  const res = await fetch(API_URL);
  const notes = await res.json();
  notesList.innerHTML = '';
  notes.forEach(note => {
    const li = document.createElement('li');
    li.innerHTML = `
      <input type="text" value="${note.content}" data-id="${note._id}">
      <button onclick="updateNote('${note._id}', this)">Update</button>
      <button onclick="deleteNote('${note._id}')">Delete</button>
    `;
    notesList.appendChild(li);
  });
}

noteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const content = noteInput.value.trim();
  if (!content) return;

  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });

  noteInput.value = '';
  fetchNotes();
});

async function updateNote(id, btn) {
  const input = btn.previousElementSibling;
  const content = input.value;

  await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });

  fetchNotes();
}

async function deleteNote(id) {
  await fetch(`${API_URL}/${id}`, {
    method: 'DELETE'
  });
  fetchNotes();
}

fetchNotes();
