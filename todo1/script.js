let todo = JSON.parse(localStorage.getItem('todo')) || [];

const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const deleteButton = document.getElementById('deleteButton');
const counter = document.getElementById('counter');
const addButton = document.querySelector('.btn');

document.addEventListener('DOMContentLoaded', () => {
	addButton.addEventListener('click', addTask);

	todoInput.addEventListener('keydown', (event) => {
		if (event.key === 'Enter') {
			addTask();
		}
	});

	deleteButton.addEventListener('click', deleteAllTasks);

	displayTasks();
});

function addTask() {
	const text = todoInput.value.trim();
	if (!text) return;

	todo.push({ text, done: false });
	saveTodo();
	todoInput.value = '';
	displayTasks();
}

function deleteAllTasks() {
	todo = [];
	saveTodo();
	displayTasks();
}

function toggleTask(index) {
	todo[index].done = !todo[index].done;
	saveTodo();
	displayTasks();
}

function editTask(index) {
	const todoItem = document.querySelector(`[data-index="${index}"] .todo-text`);
	const currentText = todo[index].text;

	const input = document.createElement('input');
	input.type = 'text';
	input.value = currentText;
	input.className = 'edit-input';

	todoItem.replaceWith(input);
	input.focus();

	input.addEventListener('blur', () => {
		const updatedText = input.value.trim();
		if (updatedText) {
			todo[index].text = updatedText;
			saveTodo();
		}
		displayTasks();
	});
}

function displayTasks() {
	todoList.innerHTML = '';

	todo.forEach((item, index) => {
		const taskContainer = document.createElement('div');
		taskContainer.className = 'todo-container';
		taskContainer.dataset.index = index;

		const checkbox = document.createElement('input');
		checkbox.type = 'checkbox';
		checkbox.checked = item.done;
		checkbox.className = 'todo-checkbox';

		checkbox.addEventListener('change', () => toggleTask(index));

		const text = document.createElement('p');
		text.textContent = item.text;
		text.className = 'todo-text';
		if (item.done) {
			text.classList.add('done');
		}
		text.addEventListener('click', () => editTask(index));

		taskContainer.appendChild(checkbox);
		taskContainer.appendChild(text);
		todoList.appendChild(taskContainer);
	});

	updateCounter();
}

function updateCounter() {
	const total = todo.length;
	const completed = todo.filter(item => item.done).length;
	counter.textContent = `Всего: ${total}, Выполнено: ${completed}, Осталось: ${total - completed}`;
}

function saveTodo() {
	localStorage.setItem('todo', JSON.stringify(todo));
}
