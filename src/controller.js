import Project from './project.js';
import Todo from './todo.js';

class AppController {
    constructor() {
        this.projects = [];
        this.currentProject = null;
        
        // Al arrancar, intentamos cargar los datos guardados
        this.load(); 
    }

    // ==========================================
    // 💾 LOCAL STORAGE (Guardar y Cargar)
    // ==========================================

    save() {
        // Convertimos todos nuestros proyectos a texto y los guardamos
        localStorage.setItem('misTareas_data', JSON.stringify(this.projects));
    }

    load() {
        const data = localStorage.getItem('misTareas_data');

        if (data) {
            // Si hay datos guardados, los recuperamos
            const parsedData = JSON.parse(data);
            
            // Re-fabricamos los proyectos y tareas para que recuperen sus métodos
            this.projects = parsedData.map(projectData => {
                const project = new Project(projectData.name);
                project.id = projectData.id; // Mantenemos el ID original
                
                project.todos = projectData.todos.map(todoData => {
                    const todo = new Todo(todoData.title, todoData.description, todoData.dueDate, todoData.priority);
                    todo.id = todoData.id;
                    todo.completed = todoData.completed;
                    return todo;
                });
                
                return project;
            });

            // Establecemos la Bandeja de Entrada como vista por defecto al cargar
            this.currentProject = this.projects.find(p => p.id === 'inbox') || this.projects[0];
            
        } else {
            // Si es la primera vez que el usuario abre la app (no hay datos), creamos lo básico
            this.init();
        }
    }

    init() {
        const bandejaDeEntrada = new Project("Bandeja de Entrada");
        bandejaDeEntrada.id = 'inbox';
        
        const tareasDiarias = new Project("Tareas Diarias");
        tareasDiarias.id = 'daily';
        
        this.projects.push(bandejaDeEntrada, tareasDiarias);
        this.currentProject = bandejaDeEntrada;
        
        this.save(); // Guardamos esta estructura base
    }

    // ==========================================
    // 📁 MÉTODOS DE PROYECTOS Y TAREAS
    // ==========================================

    getProjects() { return this.projects; }
    getCurrentProject() { return this.currentProject; }

    setCurrentProject(projectId) {
        const foundProject = this.projects.find(p => p.id === projectId);
        if (foundProject) this.currentProject = foundProject;
    }

    createNewProject(name) {
        const newProject = new Project(name);
        this.projects.push(newProject);
        this.save(); // <-- Guardamos al crear
        return newProject;
    }

    addTodoToCurrentProject(title, description, dueDate, priority) {
        const newTodo = new Todo(title, description, dueDate, priority);
        this.currentProject.addTodo(newTodo);
        this.save(); // <-- Guardamos al agregar
        return newTodo;
    }

    deleteTodoGlobal(todoId) {
        this.projects.forEach(project => project.deleteTodo(todoId));
        this.save(); // <-- Guardamos al borrar
    }

    toggleTodoCompleteGlobal(todoId) {
        this.projects.forEach(project => {
            const todo = project.getTodos().find(t => t.id === todoId);
            if (todo) todo.toggleComplete();
        });
        this.save(); // <-- Guardamos al tachar
    }

    getTodoGlobal(todoId) {
        for (let project of this.projects) {
            const todo = project.getTodos().find(t => t.id === todoId);
            if (todo) return todo;
        }
        return null;
    }

    editTodoGlobal(todoId, newTitle, newDesc, newDate, newPriority) {
        const todo = this.getTodoGlobal(todoId);
        if (todo) {
            todo.title = newTitle;
            todo.description = newDesc;
            todo.dueDate = newDate;
            todo.priority = newPriority;
            this.save(); // <-- Guardamos al editar
        }
    }
}

const appController = new AppController();
export default appController;