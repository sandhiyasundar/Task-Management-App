
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const tasksContainer = document.getElementById("tasksContainer");

let tasks = [];
let editingTaskId = null;

// Load tasks from database
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks");
        tasks = await response.json();
        displayTasks();
    } catch (error) {
        console.error("Error loading tasks:", error);
    }
}

// Add or update task
addTaskBtn.addEventListener("click", async function () {
    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const date = taskDate.value;

    if (title === "") {
        alert("Please enter task title!");
        return;
    }

    const taskData = {
        title: title,
        description: description,
        due_date: date,
        status: "Pending"
    };

    try {
        let response;

        if (editingTaskId !== null) {
            const currentTask = tasks.find(
                task => task.id === editingTaskId
            );

            taskData.status = currentTask.status;

            response = await fetch(`/api/tasks/${editingTaskId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(taskData)
            });

            editingTaskId = null;
            addTaskBtn.textContent = "Add Task";
        } else {
            response = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(taskData)
            });
        }

        if (!response.ok) {
    const errorData = await response.json();
    alert("Database Error: " + errorData.error);
    return;
}

alert("Task saved successfully!");

        taskTitle.value = "";
        taskDescription.value = "";
        taskDate.value = "";

        loadTasks();

    } catch (error) {
        console.error("Error saving task:", error);
        alert("Server connection failed!");
    }
});

// Display tasks
function displayTasks() {
    tasksContainer.innerHTML = "";

    if (tasks.length === 0) {
        tasksContainer.innerHTML =
            '<p class="empty-message">No tasks added yet!</p>';
        return;
    }

    tasks.forEach(function (task) {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        taskCard.innerHTML = `
            <h3>${task.title}</h3>
            <p>${task.description || "No description"}</p>
            <p>Deadline: ${task.due_date || "Not set"}</p>
            <p>Status: ${task.status}</p>

            <div class="task-actions">
                <button class="complete-btn"
                    onclick="completeTask(${task.id}, '${task.status}')">
                    ${task.status === "Completed" ? "Undo" : "Complete"}
                </button>

                <button onclick="editTask(${task.id})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        tasksContainer.appendChild(taskCard);
    });
}

// Complete or undo task
async function completeTask(id, currentStatus) {
    const task = tasks.find(task => task.id === id);

    const newStatus =
        currentStatus === "Completed" ? "Pending" : "Completed";

    const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: task.title,
            description: task.description,
            due_date: task.due_date,
            status: newStatus
        })
    });

    if (response.ok) {
        loadTasks();
    }
}

// Delete task
async function deleteTask(id) {
    const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE"
    });

    if (response.ok) {
        loadTasks();
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        taskTitle.value = task.title;
        taskDescription.value = task.description || "";
        taskDate.value = task.due_date || "";

        editingTaskId = id;
        addTaskBtn.textContent = "Update Task";
    }
}

// Load tasks when page opens
loadTasks();
