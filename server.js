const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "tasks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function checkDataFile() {
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir);
    }

    if (!fs.existsSync(dataFile)) {
        fs.writeFileSync(dataFile, "[]", "utf8");
    }
}

function readTasks() {
    checkDataFile();

    const fileData = fs.readFileSync(dataFile, "utf8");

    if (!fileData.trim()) {
        return [];
    }

    return JSON.parse(fileData);
}

function saveTasks(tasks) {
    checkDataFile();
    fs.writeFileSync(dataFile, JSON.stringify(tasks, null, 2), "utf8");
}

app.get("/api/tasks", (req, res) => {
    const tasks = readTasks();
    res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
    const { text } = req.body;

    if (!text || !text.trim()) {
        return res.status(400).json({ message: "Task text is required" });
    }

    const tasks = readTasks();

    const newTask = {
        id: Date.now(),
        text: text.trim(),
        done: false
    };

    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json(newTask);
});

app.patch("/api/tasks/:id", (req, res) => {
    const taskId = Number(req.params.id);
    const tasks = readTasks();

    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return res.status(404).json({ message: "Task not found" });
    }

    if (typeof req.body.done === "boolean") {
        task.done = req.body.done;
    }

    if (typeof req.body.text === "string" && req.body.text.trim()) {
        task.text = req.body.text.trim();
    }

    saveTasks(tasks);

    res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
    const taskId = Number(req.params.id);
    const tasks = readTasks();

    const filteredTasks = tasks.filter(item => item.id !== taskId);

    if (tasks.length === filteredTasks.length) {
        return res.status(404).json({ message: "Task not found" });
    }

    saveTasks(filteredTasks);

    res.json({ message: "Task deleted" });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});