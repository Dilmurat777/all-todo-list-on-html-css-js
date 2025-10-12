document.addEventListener('DOMContentLoaded', function () {
    const taskList = document.getElementById('task-list');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const totalTasksEl = document.getElementById('total-tasks');
    const completedTasksEl = document.getElementById('completed-tasks');
    const themeButtons = document.querySelectorAll('.theme-btn');
    const priorityOptions = document.querySelectorAll('.priority-option');
    const modeToggle = document.getElementById('mode-toggle');
    const prioritySelector = document.getElementById('priority-selector');
    const prioritySlider = document.getElementById('priority-slider');
    const taskDateInput = document.getElementById('task-date');
    const taskTimeInput = document.getElementById('task-time');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let currentPriority = 'medium';
    let currentTheme = 'purple-blue';
    let darkMode = localStorage.getItem('darkMode') !== 'false';

    // Установка RGB значений для CSS переменных
    document.documentElement.style.setProperty('--primary-rgb', '138, 43, 226');
    document.documentElement.style.setProperty('--secondary-rgb', '0, 198, 251');
    document.documentElement.style.setProperty('--success-rgb', '0, 230, 118');
    document.documentElement.style.setProperty('--danger-rgb', '255, 77, 77');

    // Starting ...
});