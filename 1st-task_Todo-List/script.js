const todoList = document.getElementById("todo-list");
const addButton = document.getElementById("addButton");
const newTodoInput = document.getElementById("new-todo");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function addTodo(text, completed = false) {
  const li = document.createElement("li");
  li.className = "todo-item";
  if (completed) li.classList.add("completed");

  li.innerHTML = `
    <input type="checkbox" ${completed ? "checked" : ""}>
    <label>${escapeHtml(text)}</label>
    <div class="todo-actions">
        <div class="icon edit-item">
            <i class="fa-solid fa-pen"></i>
        </div>
        <div class="icon delete-item">
            <i class="fa-solid fa-trash"></i>
        </div>
    </div>
  `;
  todoList.appendChild(li);
}

function saveTodos() {
  const todos = [];
  document.querySelectorAll(".todo-item").forEach((item) => {
    const text =
      item.querySelector("label")?.textContent ||
      item.querySelector(".edit-input")?.value;
    const completed = item.classList.contains("completed");
    todos.push({ text, completed });
  });
  localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
  const saved = localStorage.getItem("todos");
  if (!saved) return;
  const todos = JSON.parse(saved);
  todos.forEach((todo) => addTodo(todo.text, todo.completed));
}

function handleAddButtonClick() {
  const text = newTodoInput.value.trim();
  if (text !== "") {
    addTodo(text);
    newTodoInput.value = "";
    newTodoInput.focus();
    saveTodos();
  }
}

function toggleTodoCompleted(target) {
  const item = target.closest(".todo-item");
  if (!item) return;
  item.classList.toggle("completed");
  saveTodos();
}

function deleteTodoItem(target) {
  const item = target.closest(".todo-item");
  if (!item) return;
  item.remove();
  saveTodos();
}

function editTodoItem(target) {
  const item = target.closest(".todo-item");
  if (!item) return;

  const label = item.querySelector("label");
  const oldText = label.textContent;

  const input = document.createElement("input");
  input.type = "text";
  input.value = oldText;
  input.className = "edit-input";

  item.replaceChild(input, label);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  function saveEdit() {
    if (!item.contains(input)) return;
    const newText = input.value.trim() || oldText;
    const newLabel = document.createElement("label");
    newLabel.textContent = newText;
    item.replaceChild(newLabel, input);
    saveTodos();
  }

  input.addEventListener("blur", saveEdit, { once: true });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      saveEdit();
    } else if (e.key === "Escape") {
      const newLabel = document.createElement("label");
      newLabel.textContent = oldText;
      item.replaceChild(newLabel, input);
    }
  });
}

function handleTodoListClick(e) {
  const target = e.target;

  if (target.type === "checkbox") {
    toggleTodoCompleted(target);
    return;
  }

  if (target.closest(".delete-item")) {
    deleteTodoItem(target);
    return;
  }

  if (target.closest(".edit-item")) {
    editTodoItem(target);
    return;
  }
}

addButton.addEventListener("click", handleAddButtonClick);
newTodoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAddButtonClick();
});
todoList.addEventListener("click", handleTodoListClick);

loadTodos();
