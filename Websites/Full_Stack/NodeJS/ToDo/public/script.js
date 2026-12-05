function fetchTask() {
  fetch("/tasks")
    .then((res) => res.json())
    .then((tasks) => {
      const list = document.querySelector("#taskList");
      list.innerHTML = "";
      tasks.forEach((task, index) => {
        list.innerHTML += `
                <li> ${task}
                <button onclick="deleteTask(${index})">Delete</button>
                </li>
                `;
      });
    });
}

function addTask() {
  const input = document.querySelector("#taskInput");
  const task = input.value.trim();
  if (task === "") {
    return;
  }
  fetch("/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ task }),
  }).then(() => {
    input.value = "";
    fetchTask();
  });
}

function deleteTask(index) {
  fetch("/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ index }),
  }).then(() => {
    fetchTask();
  });
}

window.onload = fetchTask;
