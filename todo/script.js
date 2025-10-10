document.addEventListener('DOMContentLoaded', () => {
  const storeTasks = JSON.parse(localStorage.getItem('tasks'));

  if (storeTasks) {
    storeTasks.forEach((task) => tasks.push(task));
    updateTaskList();
    updateStates();
  }
});

const tasks = [];

const saveToLocalStore = () => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

const addTask = () => {
  const inputText = document.getElementById('inputText');
  const text = inputText.value.trim();

  if (text) {
    tasks.push({ text: text, completed: false });
    inputText.value = '';
  }
  updateTaskList();
  updateStates();
  saveToLocalStore();
};

const toggleTaskCompleted = (index) => {
  tasks[index].completed = !tasks[index].completed;
  updateTaskList();
  updateStates();
	saveToLocalStore();
	
};

const deleteTask = (index) => {
  tasks.splice(index, 1);
  updateTaskList();
  updateStates();
  saveToLocalStore();
};
const editTask = (index) => {
  const inputText = document.getElementById('inputText');
  inputText.value = tasks[index].text;
  tasks.splice(index, 1);
  updateTaskList();
  updateStates();
  saveToLocalStore();
};

const updateStates = () => {
  const completeTask = tasks.filter((item) => item.completed).length;
  const totalTask = tasks.length;
  const progress = (completeTask / totalTask) * 100;
  const progressBar = document.getElementById('progress');

  progressBar.style.width = `${progress}%	`;
	document.getElementById('numbers').innerText = `${completeTask} / ${totalTask}`;
	
	if (tasks.length && completeTask === totalTask) {
		Confetti();
	}
};

const updateTaskList = () => {
  const taskList = document.getElementById('task-list');
  taskList.innerHTML = '';

  tasks.forEach((item, index) => {
    const listItem = document.createElement('li');
    listItem.innerHTML = `
		<div class="taskItem">
            <div class="task ${item.completed === true ? 'completed' : ''}">
              <input type="checkbox" class="checkbox" ${item.completed ? 'checked' : ''}/>
              <p>${item.text}</p>
            </div>
            <div class="icons">
              <img src="./img/edit.png" alt="" onClick="editTask(${index})">
              <img src="./img/bin.png" alt="" onClick="deleteTask(${index})">
            </div>
        </div>
		`;
    listItem.addEventListener('change', () => toggleTaskCompleted(index));
    taskList.appendChild(listItem);
  });
};

document.getElementById('addButton').addEventListener('click', (e) => {
  e.preventDefault();
  addTask();
});


const Confetti = () => {
	const count = 200,
  defaults = {
    origin: { y: 0.7 },
  };

function fire(particleRatio, opts) {
  confetti(
    Object.assign({}, defaults, opts, {
      particleCount: Math.floor(count * particleRatio),
    })
  );
}

fire(0.25, {
  spread: 26,
  startVelocity: 55,
});

fire(0.2, {
  spread: 60,
});

fire(0.35, {
  spread: 100,
  decay: 0.91,
  scalar: 0.8,
});

fire(0.1, {
  spread: 120,
  startVelocity: 25,
  decay: 0.92,
  scalar: 1.2,
});

fire(0.1, {
  spread: 120,
  startVelocity: 45,
});
}