function fetchItem() {
  fetch("/items")
    .then((res) => res.json())
    .then((tasks) => {
      const list = document.querySelector(".Items");
      list.innerHTML = "";
      tasks.forEach((item, index) => {
        list.innerHTML += `
                <li > ${item}
                <button onclick="addItem(${index})">Add</button>
                </li>
                `;
      });
    });
}

function addItem(){
  fetch("/items")
    .then((res) => res.json())
    .then((tasks) => {
      const cart = document.querySelector(".cart");
      cart.innerHTML = ''
      cart.innerHTML += `
        <th></th>
        <th>${tasks[0]}</th>
        <th></th>
        <th></th>
      `;
      // tasks.forEach((item, index) => {
      //   list.innerHTML += ``;
      // });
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
    fetchItem();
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

window.onload = fetchItem;
