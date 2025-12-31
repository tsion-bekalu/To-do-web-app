let allTodos = [];

// Load tasks when page is ready
document.addEventListener("DOMContentLoaded", fetchTodos);

// Add new task
document.getElementById("todoForm").addEventListener("submit", addTodo);

// Filters
document
  .getElementById("categoryFilter")
  .addEventListener("change", fetchTodos);
document.getElementById("sortSelect").addEventListener("change", fetchTodos);

//fetchTodos
async function fetchTodos() {
  const categoryValue = document.getElementById("categoryFilter").value;
  const sortValue = document.getElementById("sortSelect").value;

  let query = [];

  if (categoryValue)
    query.push(`category=${encodeURIComponent(categoryValue)}`);
  if (sortValue) {
    const [key, order] = sortValue.split(":");
    query.push(`_sort=${encodeURIComponent(key)}`);
    query.push(`_order=${encodeURIComponent(order)}`);
  }

  const queryString = query.length ? `?${query.join("&")}` : "";

  const response = await fetch(`http://localhost:3000/todos${queryString}`);
  const data = await response.json();
  allTodos = data;
  renderTodos(allTodos);
}

// Render tasks
function renderTodos(data) {
  const container = document.getElementById("todos");
  const template = document.getElementById("todoTemplate");
  container.innerHTML = "";

  data.forEach((task) => {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector(".todo-card");
    const checkbox = clone.querySelector(".completeToggle");

    if (task.completed) {
      card.classList.add("is-done");
      checkbox.checked = true;
    }

    card.dataset.id = task.id;
    clone.querySelector(".title").textContent = task.title;
    clone.querySelector(".desc").textContent = task.description;
    clone.querySelector(".due").textContent = task.dueDate;

    const badge = clone.querySelector(".badge.category");
    badge.textContent = task.category;
    badge.classList.add(task.category);

    container.appendChild(clone);
  });
}

// Add new task
async function addTodo(event) {
  event.preventDefault();

  const newTask = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    category: document.getElementById("category").value,
    dueDate: document.getElementById("dueDate").value,
    completed: false,
  };

  await fetch("http://localhost:3000/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newTask),
  });

  event.target.reset();
  fetchTodos();
}

// Card actions (delete, edit, save, cancel, complete)
document
  .getElementById("todos")
  .addEventListener("click", async function (event) {
    const target = event.target;
    const card = target.closest(".todo-card");
    if (!card) return;

    const taskId = card.dataset.id;

    // Delete
    if (target.classList.contains("delete")) {
      if (confirm("Delete this?")) {
        await fetch(`http://localhost:3000/todos/${taskId}`, {
          method: "DELETE",
        });
        fetchTodos();
      }
    }

    // Edit
    if (target.classList.contains("edit")) {
      const form = card.querySelector(".editForm");
      form.classList.toggle("hidden");
      form.querySelector('[name="title"]').value =
        card.querySelector(".title").textContent;
      form.querySelector('[name="description"]').value =
        card.querySelector(".desc").textContent;
      form.querySelector('[name="category"]').value =
        card.querySelector(".badge.category").textContent;
      form.querySelector('[name="dueDate"]').value =
        card.querySelector(".due").textContent;
    }

    // Save
    if (target.classList.contains("primary") && target.closest(".editForm")) {
      event.preventDefault();
      const form = target.closest(".editForm");

      const updatedData = {
        title: form.querySelector('[name="title"]').value,
        description: form.querySelector('[name="description"]').value,
        category: form.querySelector('[name="category"]').value,
        dueDate: form.querySelector('[name="dueDate"]').value,
      };

      await fetch(`http://localhost:3000/todos/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      fetchTodos();
    }

    // Cancel
    if (target.classList.contains("cancel")) {
      const form = target.closest(".editForm");
      form.classList.add("hidden");
    }

    // Complete toggle
    if (target.classList.contains("completeToggle")) {
      const isChecked = target.checked;
      card.classList.toggle("is-done", isChecked);

      await fetch(`http://localhost:3000/todos/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: isChecked }),
      });
    }
  });

// Dark mode toggle
const themeToggle = document.getElementById("themeToggle");

const enableLightmode = () => {
  document.body.classList.add("light-mode");
  localStorage.setItem("light-mode", "active");
};

const disableLightmode = () => {
  document.body.classList.remove("light-mode");
  localStorage.setItem("light-mode", "inactive");
};

if (localStorage.getItem("light-mode") === "active") {
  enableLightmode();
}

themeToggle.addEventListener("click", () => {
  if (document.body.classList.contains("light-mode")) {
    disableLightmode();
  } else {
    enableLightmode();
  }
});
