export default class Todo {
    constructor(title, description, dueDate, priority) {
        this.id = Date.now().toString(); // Genera un ID único basado en la fecha exacta
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority; // Puede ser 'high', 'medium' o 'low'
        this.completed = false; // Por defecto, una tarea nueva no está completada
    }

    toggleComplete() {
        this.completed = !this.completed;
    }
}