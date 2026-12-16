// ===== DATOS EDITABLES DE LA TARJETA =====
window.CONFIG = {
  // Fecha y hora de la ceremonia (hora de Argentina, -03:00). CONFIRMAR EL MES.
  fecha: "2027-06-19T21:00:00-03:00",
  duracionHoras: 6,

  titulo: "Casamiento de Flor y Ger",
  lugar: "Salón Muriel, CABA",
  // Link de Google Maps del salón (si queda vacío, busca "Salón Muriel CABA").
  mapa: "",

  // Fotos del carrusel "momentos" (en orden).
  fotos: [
    "assets/momentos/momento-1.jpg",
    "assets/momentos/momento-2.jpg",
    "assets/momentos/momento-3.jpg",
    "assets/momentos/momento-4.jpg",
    "assets/momentos/momento-5.jpg",
    "assets/momentos/momento-6.jpg"
  ],

  // Datos para regalos (botón VER DATOS).
  regalos: {
    alias: "flor.y.ger.boda",
    cbu: "0000000000000000000000",
    titular: "Nombre Apellido",
    banco: "Banco"
  },

  // Dónde llegan las respuestas (confirmaciones, canciones y firmas):
  // pegá acá la URL de la Web App de Google Apps Script (ver apps-script.gs).
  sheetsUrl: "",
  // Opcional: número de WhatsApp (con código de país, sin + ni espacios) para recibir
  // la confirmación por WhatsApp si no usás Google Sheets. Ej: "5491112345678"
  whatsapp: ""
};
