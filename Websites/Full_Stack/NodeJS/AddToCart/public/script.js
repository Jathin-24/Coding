// public/script.js

function fetchCart() {
  fetch("/cart")
    .then(res => res.json())
    .then(items => {
      const list = document.querySelector("#cartList");
      list.innerHTML = "";
      items.forEach((item, index) => {
        list.innerHTML += `
          <li>${item.name} - Qty: ${item.qty}, Price: ₹${item.price}
            <button onclick="deleteItem(${index})">Delete</button>
          </li>`;
      });
    });
}

function addItem() {
  const name = document.querySelector("#itemName").value.trim();
  const qty = parseInt(document.querySelector("#itemQty").value);
  const price = parseFloat(document.querySelector("#itemPrice").value);

  if (!name || isNaN(qty) || isNaN(price)) {
    alert("Please enter valid item details.");
    return;
  }

  fetch("/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, qty, price }),
  }).then(() => {
    document.querySelector("#itemName").value = "";
    document.querySelector("#itemQty").value = "";
    document.querySelector("#itemPrice").value = "";
    fetchCart();
  });
}

function deleteItem(index) {
  fetch("/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ index }),
  }).then(() => fetchCart());
}

function calculateTotal() {
  fetch("/cart")
    .then(res => res.json())
    .then(items => {
      let total = 0;
      items.forEach(item => {
        total += item.qty * item.price;
      });
      document.querySelector("#totalDisplay").textContent = `Total: ₹${total}`;
    });
}

window.onload = fetchCart;
