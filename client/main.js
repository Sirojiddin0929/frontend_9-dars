
const API_URL = 'http://localhost:3002/todos';

const todoList = document.getElementById('todoList');
const addInput = document.getElementById('addInput');
const addButton = document.getElementById('addButton');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const todoTotal = document.getElementById('todoTotal');

let currentTasks = [];

async function fetchTodos() {
    const filter = filterSelect.value;
    const search = searchInput.value;
    let url = API_URL;
    const params = new URLSearchParams();
    
    if (filter === 'active') params.append('completed', 'false');
    if (filter === 'completed') params.append('completed', 'true');
    if (search) params.append('search', search);
    
    if (params.toString()) url += `?${params.toString()}`;

    try {
        const response = await fetch(url);
        currentTasks = await response.json();
        render(currentTasks);
        updateStats();
    } catch (error) {
        console.error('Error fetching todos:', error);
    }
}

async function updateStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const stats = await response.json();
        todoTotal.textContent = `Total: ${stats.total} • Active: ${stats.active} • Completed: ${stats.completed}`;
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
}

function render(tasks) {
    if (tasks.length === 0) {
        todoList.innerHTML = `<li class="todo-item" style="justify-content:center; color: inherit;">No tasks found</li>`;
    } else {
        todoList.innerHTML = tasks.map(task => `
            <li class="todo-item ${task.completed ? 'todo-item--completed' : ''}" data-id="${task.id}">
                <div class="todo-item-left">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} class="toggle-check">
                    <div class="todo-item-text">
                        <span class="todo-item-title">${task.text}</span>
                        <span class="todo-item-meta">${task.time}</span>
                    </div>
                </div>
                <div class="todo-item-buttons">
                    <button class="edit-btn">✎</button>
                    <button class="delete-btn">×</button>
                </div>
            </li>
        `).join('');
    }
}

addButton.addEventListener('click', async () => {
    const text = addInput.value.trim();
    if (text) {
        try {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            addInput.value = '';
            fetchTodos();
        } catch (error) {
            console.error('Error adding todo:', error);
        }
    }
});

searchInput.addEventListener('input', fetchTodos);
filterSelect.addEventListener('change', fetchTodos);

todoList.addEventListener('click', async (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.classList.contains('delete-btn')) {
        try {
            await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            fetchTodos();
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    } 
    else if (e.target.classList.contains('edit-btn')) {
        const titleSpan = li.querySelector('.todo-item-title');
        const currentText = titleSpan.textContent;
        const newText = prompt("Tahrirlash:", currentText);
        
        if (newText !== null && newText.trim() !== "") {
            try {
                await fetch(`${API_URL}/${id}/text`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: newText.trim() })
                });
                fetchTodos();
            } catch (error) {
                console.error('Error updating text:', error);
            }
        }
    } 
    else if (e.target.classList.contains('toggle-check')) {
        const completed = e.target.checked;
        try {
            await fetch(`${API_URL}/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed })
            });
            fetchTodos();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    }
});

document.getElementById('setAllCompleted').addEventListener('click', async () => {
    try {
        await fetch(`${API_URL}/complete-all`, { method: 'PATCH' });
        fetchTodos();
    } catch (error) {
        console.error('Error completing all:', error);
    }
});

document.getElementById('setAllActive').addEventListener('click', async () => {
    try {
        await fetch(`${API_URL}/active-all`, { method: 'PATCH' });
        fetchTodos();
    } catch (error) {
        console.error('Error activating all:', error);
    }
});

document.getElementById('clearCompleted').addEventListener('click', async () => {
    try {
        await fetch(`${API_URL}/completed`, { method: 'DELETE' });
        fetchTodos();
    } catch (error) {
        console.error('Error clearing completed:', error);
    }
});

document.getElementById('clearAll').addEventListener('click', async () => {
    if (confirm("Hammasini o'chirish?")) {
        try {
            await fetch(`${API_URL}/all`, { method: 'DELETE' });
            fetchTodos();
        } catch (error) {
            console.error('Error clearing all:', error);
        }
    }
});

document.getElementById('themeSelect').addEventListener('change', (e) => {
    document.getElementById('todoCard').className = `todo-card theme-${e.target.value}`;
});

// Initial load
fetchTodos();
