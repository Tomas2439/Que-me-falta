import appController from './controller.js';

const domController = (() => {
    // 1. Capturamos los elementos principales
    const projectsList = document.getElementById('projects-list');
    const currentProjectTitle = document.getElementById('current-project-title');
    const todosContainer = document.getElementById('todos-container');

    // NUEVO: Capturamos los elementos del Modal de Proyectos
    const btnAddProject = document.getElementById('btn-add-project');
    const modalProject = document.getElementById('modal-project');
    const formProject = document.getElementById('form-project');
    const inputProjectName = document.getElementById('project-name');
    const btnCancelProject = document.getElementById('btn-cancel-project');

    // 2. Funciones de renderizado (Igual que antes)
    const renderProjects = () => {
        projectsList.innerHTML = '';
        const projects = appController.getProjects();
        const currentProject = appController.getCurrentProject();

        projects.forEach(project => {
            const li = document.createElement('li');
            li.classList.add('project-item');
            if (project.id === currentProject.id) li.classList.add('active');

            li.textContent = project.name;
            li.dataset.id = project.id;

            li.addEventListener('click', () => {
                appController.setCurrentProject(project.id);
                renderAll();
            });

            projectsList.appendChild(li);
        });
    };

    const renderTodos = () => {
        todosContainer.innerHTML = '';
        const currentProject = appController.getCurrentProject();
        currentProjectTitle.textContent = currentProject.name;

        let todos = [];

        // MAGIA 1: Si es Bandeja de Entrada, juntamos TODAS las tareas
        if (currentProject.id === 'inbox') {
            appController.getProjects().forEach(p => {
                todos = todos.concat(p.getTodos());
            });
        } else {
            todos = currentProject.getTodos();
        }

        if (todos.length === 0) {
            todosContainer.innerHTML = '<p style="color: #64748b; text-align: center; margin-top: 20px;">No hay tareas para mostrar.</p>';
            return;
        }

        todos.forEach(todo => {
            const todoCard = document.createElement('div');
            todoCard.classList.add('todo-card', `priority-${todo.priority}`);
            const textStyle = todo.completed ? 'text-decoration: line-through; opacity: 0.6;' : '';

            // MAGIA 2: Solo dibujamos la etiqueta de fecha si la tarea tiene una
            const dateHtml = todo.dueDate ? `<span class="todo-date">📅 ${todo.dueDate}</span>` : '';
            // MAGIA 3 (NUEVA): Solo dibujamos la descripción si el usuario escribió algo
            const descHtml = todo.description ? `<p class="todo-desc" style="font-size: 0.85rem; color: #6482ac; margin-top: 4px; margin-bottom: 6px;">${todo.description}</p>` : '';
            todoCard.innerHTML = `
                <div class="todo-checkbox">
                    <input type="checkbox" class="check-btn" ${todo.completed ? 'checked' : ''}>
                </div>
                <div class="todo-info">
                    <p class="todo-title" style="${textStyle}">${todo.title}</p>
                    ${descHtml}
                    ${dateHtml}
                </div>
                <div class="todo-actions">
                    <button class="btn-icon edit-btn">✏️</button>
                    <button class="btn-icon delete-btn">🗑️</button>
                </div>
            `;

            const checkbox = todoCard.querySelector('.check-btn');
            const deleteBtn = todoCard.querySelector('.delete-btn');
            const editBtn = todoCard.querySelector('.edit-btn');

            // Usamos las nuevas funciones globales del controlador
            checkbox.addEventListener('change', () => {
                appController.toggleTodoCompleteGlobal(todo.id);
                renderTodos();
            });

            deleteBtn.addEventListener('click', () => {
                appController.deleteTodoGlobal(todo.id);
                renderTodos();
            });
            // NUEVO: Evento para abrir la edición
            editBtn.addEventListener('click', () => {
                // 1. Memorizamos el ID de la tarea
                currentEditingTodoId = todo.id;

                // 2. Autocompletamos el formulario con los datos viejos
                inputEditTitle.value = todo.title;
                inputEditDesc.value = todo.description || '';
                inputEditDate.value = todo.dueDate || '';
                inputEditPriority.value = todo.priority || 'low';

                // 3. Mostramos la ventana
                modalEdit.showModal();
            });
            todosContainer.appendChild(todoCard);
        });
    };

    const renderAll = () => {
        renderProjects();
        renderTodos();
    };

    // --- NUEVO: EVENT LISTENERS PARA EL MODAL DE PROYECTOS ---

    // Abrir modal
    btnAddProject.addEventListener('click', () => {
        modalProject.showModal(); // API nativa de HTML5 para abrir
    });

    // Cerrar modal (botón cancelar)
    btnCancelProject.addEventListener('click', () => {
        modalProject.close();
        formProject.reset(); // Limpiamos el texto que haya quedado
    });

    // Guardar el proyecto
    formProject.addEventListener('submit', (e) => {
        e.preventDefault(); // Evita que la página se recargue al mandar el formulario

        const newName = inputProjectName.value;

        // 1. Le decimos al controlador que cree el proyecto
        const newProject = appController.createNewProject(newName);

        // 2. Automáticamente seleccionamos este nuevo proyecto como el activo
        appController.setCurrentProject(newProject.id);

        // 3. Volvemos a dibujar toda la pantalla
        renderAll();

        // 4. Cerramos y limpiamos
        modalProject.close();
        formProject.reset();
    });
    // --- NUEVO: EVENT LISTENERS PARA EL MODAL DE TAREAS ---

    // Capturamos los elementos del nuevo modal
    const btnAddTodo = document.getElementById('btn-add-todo');
    const modalTodo = document.getElementById('modal-todo');
    const formTodo = document.getElementById('form-todo');
    const inputTodoTitle = document.getElementById('todo-title');
    const inputTodoDesc = document.getElementById('todo-desc');
    const inputTodoDate = document.getElementById('todo-date');
    const inputTodoPriority = document.getElementById('todo-priority');
    const btnCancelTodo = document.getElementById('btn-cancel-todo');

    const modalDaily = document.getElementById('modal-daily');
    const formDaily = document.getElementById('form-daily');
    const inputDailyTitle = document.getElementById('daily-title');
    const btnCancelDaily = document.getElementById('btn-cancel-daily');

    const modalEdit = document.getElementById('modal-edit');
    const formEdit = document.getElementById('form-edit');
    const inputEditTitle = document.getElementById('edit-title');
    const inputEditDesc = document.getElementById('edit-desc');
    const inputEditDate = document.getElementById('edit-date');
    const inputEditPriority = document.getElementById('edit-priority');
    const btnCancelEdit = document.getElementById('btn-cancel-edit');

    // VARIABLE CLAVE: Aquí recordaremos qué tarea estamos editando
    let currentEditingTodoId = null;

    // Abrir modal de tareas
    // Reemplaza el evento 'click' de btnAddTodo que tenías por este:
    btnAddTodo.addEventListener('click', () => {
        const currentProject = appController.getCurrentProject();
        if (currentProject.id === 'daily') {
            modalDaily.showModal(); // Abre el chiquito
        } else {
            modalTodo.showModal(); // Abre el normal
        }
    });

    // --- NUEVO: Eventos para el Modal Diario ---
    btnCancelDaily.addEventListener('click', () => {
        modalDaily.close();
        formDaily.reset();
    });

    formDaily.addEventListener('submit', (e) => {
        e.preventDefault();
        // Enviamos el título, pero dejamos descripción y fecha vacíos. Prioridad baja por defecto.
        appController.addTodoToCurrentProject(inputDailyTitle.value, "", "", "low");
        renderAll();
        modalDaily.close();
        formDaily.reset();
    });

    // Cerrar modal de tareas
    btnCancelTodo.addEventListener('click', () => {
        modalTodo.close();
        formTodo.reset();
    });

    // Guardar la tarea nueva
    formTodo.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Extraemos los valores del formulario
        const title = inputTodoTitle.value;
        const desc = inputTodoDesc.value;
        const date = inputTodoDate.value;
        const priority = inputTodoPriority.value;

        // 2. Le decimos al cerebro que cree la tarea en el proyecto activo
        appController.addTodoToCurrentProject(title, desc, date, priority);

        // 3. Volvemos a dibujar para que la nueva tarea aparezca en pantalla
        renderAll();

        // 4. Cerramos y limpiamos
        modalTodo.close();
        formTodo.reset();
    });
    // --- EVENTOS PARA EL MODAL DE EDITAR ---
    btnCancelEdit.addEventListener('click', () => {
        modalEdit.close();
        formEdit.reset();
        currentEditingTodoId = null; // Limpiamos la memoria
    });

    formEdit.addEventListener('submit', (e) => {
        e.preventDefault();

        // Si tenemos un ID en memoria, mandamos a actualizar
        if (currentEditingTodoId) {
            appController.editTodoGlobal(
                currentEditingTodoId,
                inputEditTitle.value,
                inputEditDesc.value,
                inputEditDate.value,
                inputEditPriority.value
            );

            renderAll(); // Redibujamos para ver los cambios
            modalEdit.close();
            formEdit.reset();
            currentEditingTodoId = null;
        }
    });
    return { renderAll };
})();

export default domController;