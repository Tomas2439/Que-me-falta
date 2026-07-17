import './style.css';
import domController from './dom.js';

// ¡El controlador ya cargó los datos de localStorage por nosotros!
// Solo necesitamos decirle al DOM que dibuje la pantalla.
domController.renderAll();

console.log("¡To-Do List iniciada con persistencia de datos! 💾");