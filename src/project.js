export default class Project {
    constructor(name) {
        this.id = Date.now().toString();
        this.name = name;
        this.todos = []; // Aquí guardaremos los objetos Todo
    }

    addTodo(todo) {
        this.todos.push(todo);
    }

    deleteTodo(todoId) {
        // Filtra el arreglo para quedarse con todas las tareas EXCEPTO la que queremos borrar
        this.todos = this.todos.filter(todo => todo.id !== todoId);
    }

    getTodos() {
        return this.todos;
    }
}