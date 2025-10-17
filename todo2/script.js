document.addEventListener('DOMContentLoaded', () => {
  // ==== Elements ====
  const taskInput = document.getElementById('new-task');
  const addBtn = document.getElementById('add-btn');
  const taskList = document.getElementById('task-list');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const totalTasksEl = document.getElementById('total-tasks');
  const completedTasksEl = document.getElementById('completed-tasks');
  const themeButtons = document.querySelectorAll('.theme-btn');
  const priorityOptions = document.querySelectorAll('.priority-option');
  const modeToggle = document.getElementById('mode-toggle');
  const prioritySelector = document.getElementById('property-selector');

  const prioritySlider = document.getElementById('priority-slider');
  const taskDateInput = document.getElementById('task-date');
  const taskTimeInput = document.getElementById('task-time');

  // ==== State ====
  let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
  let currentFilter = 'all';
  let currentPriority = 'medium';
  let currentTheme = 'purple-blue';
  let darkMode = localStorage.getItem('darkMode') !== 'false';

  // ==== Initialize CSS Variables ====
  document.documentElement.style.setProperty('--primary-rgb', '138, 43, 226');
  document.documentElement.style.setProperty('--secondary-rgb', '0, 198, 251');
  document.documentElement.style.setProperty('--success-rgb', '0, 230, 118');
  document.documentElement.style.setProperty('--danger-rgb', '255, 77, 77');

  // ==== Initialization ====
  function init() {
    setTheme(darkMode ? 'dark' : 'light');

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const time = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    taskDateInput.value = today;
    taskTimeInput.value = time;

    renderTasks();
    updateStats();
    setupEventListeners();
    updatePrioritySlider();

    // Nice animation for priority selector
    setTimeout(() => {
      prioritySelector.style.transform = 'scale(1.05)';
      setTimeout(() => (prioritySelector.style.transform = 'scale(1)'), 300);
    }, 500);
  }

  // ==== Event Listeners ====
  function setupEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTask());
    modeToggle.addEventListener('click', toggleDarkMode);
    window.addEventListener('resize', updatePrioritySlider);

    filterButtons.forEach((button) =>
      button.addEventListener('click', function () {
        filterButtons.forEach((btn) => btn.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderTasks();
      }),
    );

    themeButtons.forEach((button) =>
      button.addEventListener('click', function () {
        themeButtons.forEach((btn) => btn.classList.remove('active'));
        this.classList.add('active');
        currentTheme = this.dataset.theme;
        applyColorTheme(currentTheme);
      }),
    );

    priorityOptions.forEach((option) =>
      option.addEventListener('click', function () {
        priorityOptions.forEach((opt) => opt.classList.remove('selected'));
        this.classList.add('selected');
        currentPriority = this.dataset.priority.toLowerCase();
        updatePrioritySlider();

        // small bounce animation
        this.style.transform = 'scale(1.1)';
        setTimeout(() => (this.style.transform = 'scale(1)'), 200);
      }),
    );
  }

  // ==== Task Logic ====
  function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') {
      animateInputError();
      return;
    }

    const date = taskDateInput.value;
    const time = taskTimeInput.value;

    let formattedDate = '';
    if (date) {
      const dateObj = new Date(date);
      formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
      if (time) formattedDate += ` at ${time}`;
    }

    const newTask = {
      id: Date.now(),
      text: taskText,
      completed: false,
      priority: currentPriority,
      createdAt: new Date(),
      dueDate: date,
      dueTime: time,
      formattedDate,
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    updateStats();

    taskInput.value = '';
    taskInput.focus();

    // Add animation
    setTimeout(() => {
      const taskElement = document.querySelector(`[data-id="${newTask.id}"]`);
      if (taskElement) {
        taskElement.classList.add('task-enter');
        setTimeout(() => taskElement.classList.remove('task-enter'), 500);
      }
    }, 10);

    addBtn.style.transform = 'scale(0.95)';
    setTimeout(() => (addBtn.style.transform = 'scale(1)'), 150);
  }

  function toggleTaskComplete(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();
    renderTasks();
    updateStats();
  }

  function deleteTask(taskId) {
    tasks = tasks.filter((t) => t.id !== taskId);
    saveTasks();
    renderTasks();
    updateStats();
  }

  // ==== Rendering ====
  function renderTasks() {
    taskList.innerHTML = '';

    let filteredTasks = tasks;
    if (currentFilter === 'active') filteredTasks = tasks.filter((t) => !t.completed);
    else if (currentFilter === 'completed') filteredTasks = tasks.filter((t) => t.completed);

    if (filteredTasks.length === 0) {
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'empty-state';
      emptyMessage.innerHTML =
        currentFilter === 'all'
          ? `<i class="fas fa-tasks"></i><h3>No tasks yet!</h3><p>Add your first task to get started</p>`
          : currentFilter === 'active'
          ? `<i class="fas fa-clock"></i><h3>No active tasks</h3><p>You are doing great!</p>`
          : `<i class="fas fa-check-circle"></i><h3>No completed tasks</h3><p>Finish some tasks to see them here</p>`;
      taskList.appendChild(emptyMessage);
      return;
    }

    filteredTasks.forEach((task) => {
      const taskEl = document.createElement('div');
      taskEl.className = `task ${task.completed ? 'completed' : ''}`;
      taskEl.dataset.id = task.id;

      const priorityClass = `priority-${task.priority}`;
      const dateDisplay = task.formattedDate
        ? `<div class="task-meta"><i class="fas fa-calendar-alt"></i><span>${task.formattedDate}</span></div>`
        : '';

      taskEl.innerHTML = `
        <div class="priority-indicator ${priorityClass}"></div>
        <label class="checkbox-container">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        <div class="task-content">
          <p>${task.text}</p>
          ${dateDisplay}
        </div>
        <div class="task-actions">
          <button class="task-btn complete-btn" title="${
            task.completed ? 'Mark as incomplete' : 'Mark as completed'
          }"><i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i></button>
          <button class="task-btn delete-btn" title="Delete task"><i class="fas fa-trash"></i></button>
        </div>
      `;

      taskList.appendChild(taskEl);

      // Attach listeners
      taskEl.querySelector('input').addEventListener('change', () => toggleTaskComplete(task.id));
      taskEl.querySelector('.complete-btn').addEventListener('click', () => toggleTaskComplete(task.id));
      taskEl.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));
    });
  }

  // ==== Utility Functions ====
  function updateStats() {
    const totalTasks = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    totalTasksEl.textContent = `${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'}`;
    completedTasksEl.textContent = `${completed} completed`;
  }

  function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }

  function animateInputError() {
    taskInput.style.borderColor = 'var(--danger)';
    taskInput.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-5px)' },
        { transform: 'translateX(5px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 150, iterations: 2 },
    );
    setTimeout(() => (taskInput.style.borderColor = 'var(--card-border)'), 800);
  }

  function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode);
    setTheme(darkMode ? 'dark' : 'light');

    modeToggle.style.transform = 'scale(1.2) rotate(180deg)';
    setTimeout(() => (modeToggle.style.transform = 'scale(1) rotate(0)'), 300);
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    modeToggle.innerHTML =
      theme === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    modeToggle.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }

  function applyColorTheme(theme) {
    let primary, primaryDark, secondary;

    switch (theme) {
      case 'purple-blue':
        primary = '#8a2be2';
        primaryDark = '#5f1d9e';
        secondary = '#00c6fb';
        break;
      case 'red-yellow':
        primary = '#ff4d4d';
        primaryDark = '#c0392b';
        secondary = '#fdcb6e';
        break;
      case 'purple-pink':
        primary = '#6c5ce7';
        primaryDark = '#4834d4';
        secondary = '#e84393';
        break;
      case 'orange-yellow':
        primary = '#e17055';
        primaryDark = '#d63031';
        secondary = '#fdcb6e';
        break;
      default:
        primary = '#8a2be2';
        primaryDark = '#5f1d9e';
        secondary = '#00c6fb';
    }

    document.documentElement.style.setProperty('--primary', primary);
    document.documentElement.style.setProperty('--primary-dark', primaryDark);
    document.documentElement.style.setProperty('--secondary', secondary);
  }

  function updatePrioritySlider() {
    const selected = document.querySelector('.priority-option.selected');
    if (!selected) return;

    const optionRect = selected.getBoundingClientRect();
    const containerRect = prioritySelector.getBoundingClientRect();
    const left = optionRect.left - containerRect.left - 3;

    prioritySlider.style.transform = `translateX(${left}px)`;

    let color = 'var(--medium-priority)';
    if (currentPriority === 'high') color = 'var(--high-priority)';
    else if (currentPriority === 'low') color = 'var(--low-priority)';

    prioritySlider.style.boxShadow = `0 0 10px ${color}`;
  }

  // ==== Start ====
  init();
});
