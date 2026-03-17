document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const taskInput = document.querySelector('#taskInput');
    const addTaskBtn = document.querySelector('#addTaskBtn');
    const taskList = document.querySelector('#taskList');
    const progressBar = document.querySelector('#progressBar');
    const progressText = document.querySelector('#progressText');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const footerStats = document.querySelector('#footerStats');
    const clearCompletedBtn = document.querySelector('#clearCompleted');

    // State Management
    let tasks = JSON.parse(localStorage.getItem('zenTasks')) || [];
    let currentFilter = 'all';

    // Init
    renderTasks();

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    });

    // Core Functions
    function addTask() {
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
        taskInput.value = '';
        saveTasks();
        renderTasks();
    }

    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.style.animation = 'fadeOut 0.3s forwards';
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }, 300);
        } else {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }
    }

    function renderTasks() {
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <button class="checkbox-btn ${task.completed ? 'checked' : ''}" onclick="window.toggleTask('${task.id}')">
                    ${task.completed ? '<i data-lucide="check"></i>' : ''}
                </button>
                <span class="task-text">${task.text}</span>
                <button class="delete-btn" onclick="window.deleteTask('${task.id}')" aria-label="Delete Task">
                    <i data-lucide="trash-2"></i>
                </button>
            </li>
        `).join('');

        // Re-initialize Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }

        updateStats();
    }

    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const activeCount = total - completed;
        
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        progressBar.style.width = `${percentage}%`;
        progressText.innerText = `${percentage}% Complete`;
        
        footerStats.innerText = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;
    }

    function saveTasks() {
        localStorage.setItem('zenTasks', JSON.stringify(tasks));
    }

    // Expose functions to global for onclick
    window.toggleTask = toggleTask;
    window.deleteTask = deleteTask;
});

// Add fadeOut animation dynamically
const style = document.createElement('style');
style.textContent = \`
@keyframes fadeOut {
    from { opacity: 1; transform: scale(1); }
    to { opacity: 0; transform: scale(0.9); }
}
\`;
document.head.appendChild(style);
