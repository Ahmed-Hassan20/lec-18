// Interfaces
interface Task {
    id: string;
    title: string;
    createdAt: string;
    status: 'todo' | 'completed';
}

type FilterType = 'all' | 'todo' | 'completed';

// State
let tasks: Task[] = [];
let currentFilter: FilterType = 'all';

// DOM Elements
const taskInput = document.getElementById('taskInput') as HTMLInputElement;
const createBtn = document.getElementById('createBtn') as HTMLButtonElement;
const taskList = document.getElementById('taskList') as HTMLUListElement;
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
});

// Event Listeners
createBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const target = e.target as HTMLButtonElement;
        const filter = target.getAttribute('data-filter') as FilterType;
        setFilter(filter);
        
        // Update UI active state
        filterBtns.forEach(b => b.classList.remove('active'));
        target.classList.add('active');
    });
});

// Functions
function addTask(): void {
    const title = taskInput.value.trim();
    if (title === '') return;

    const newTask: Task = {
        id: crypto.randomUUID(),
        title: title,
        createdAt: new Date().toLocaleString(),
        status: 'todo'
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
}

function toggleTaskStatus(id: string): void {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = task.status === 'todo' ? 'completed' : 'todo';
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id: string): void {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function setFilter(filter: FilterType): void {
    currentFilter = filter;
    renderTasks();
}

function renderTasks(): void {
    taskList.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'all') return true;
        return task.status === currentFilter;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.status}`;
        
        li.innerHTML = `
            <div class="task-content">
                <span class="task-title">${escapeHtml(task.title)}</span>
                <span class="task-date">${task.createdAt}</span>
            </div>
            <div class="task-actions">
                <div class="checkbox ${task.status === 'completed' ? 'checked' : ''}" onclick="window.toggleTask('${task.id}')"></div>
                <button class="delete-btn" onclick="window.deleteTask('${task.id}')">×</button>
            </div>
        `;
        
        taskList.appendChild(li);
    });
}

function saveTasks(): void {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks(): void {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

function escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Expose functions to global scope for inline onclick handlers
// Note: In a module system, we would attach event listeners differently, 
// but for this simple setup, extending window is convenient.
(window as any).toggleTask = toggleTaskStatus;
(window as any).deleteTask = deleteTask;
