const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyText = document.getElementById("emptyText");
const checkAll = document.getElementById("checkAll");

let tasks = [];

async function loadTasks() {
    const response = await fetch("/api/tasks");
    tasks = await response.json();

    renderTasks();
}

async function addTask(text) {
    const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
    });

    if (!response.ok) {
        return;
    }

    const newTask = await response.json();
    tasks.push(newTask);

    renderTasks();
}

async function updateTask(id, changes) {
    const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(changes)
    });

    if (!response.ok) {
        return;
    }

    const updatedTask = await response.json();

    tasks = tasks.map(task => {
        if (task.id === updatedTask.id) {
            return updatedTask;
        }

        return task;
    });

    renderTasks();
}

async function deleteTask(id) {
    const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        emptyText.style.display = "block";
        checkAll.checked = false;
        return;
    }

    emptyText.style.display = "none";

    tasks.forEach(task => {
        const taskItem = createTaskElement(task);
        taskList.appendChild(taskItem);
    });

    checkAll.checked = tasks.every(task => task.done);
}

function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task-row";

    if (task.done) {
        li.classList.add("done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    checkbox.addEventListener("change", () => {
        updateTask(task.id, { done: checkbox.checked });
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const buttons = document.createElement("div");
    buttons.className = "row-buttons";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Del";

    editBtn.addEventListener("click", () => {
        turnOnEditMode(li, task);
    });

    deleteBtn.addEventListener("click", () => {
        deleteTask(task.id);
    });

    buttons.appendChild(editBtn);
    buttons.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(buttons);

    return li;
}

function turnOnEditMode(li, task) {
    li.innerHTML = "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "edit-input";
    input.value = task.text;

    const buttons = document.createElement("div");
    buttons.className = "row-buttons";

    const saveBtn = document.createElement("button");
    saveBtn.className = "save-btn";
    saveBtn.textContent = "Save";

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "cancel-btn";
    cancelBtn.textContent = "Cancel";

    saveBtn.addEventListener("click", () => {
        const newText = input.value.trim();

        if (newText) {
            updateTask(task.id, {
                text: newText,
                done: checkbox.checked
            });
        }
    });

    cancelBtn.addEventListener("click", () => {
        renderTasks();
    });

    checkbox.addEventListener("change", () => {
        task.done = checkbox.checked;
    });

    buttons.appendChild(saveBtn);
    buttons.appendChild(cancelBtn);

    li.appendChild(checkbox);
    li.appendChild(input);
    li.appendChild(buttons);

    input.focus();
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        return;
    }

    addTask(text);
    taskInput.value = "";
});

checkAll.addEventListener("change", async () => {
    const doneValue = checkAll.checked;

    for (const task of tasks) {
        await updateTask(task.id, { done: doneValue });
    }
});

loadTasks();