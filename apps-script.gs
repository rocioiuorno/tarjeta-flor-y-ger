// Recibe las respuestas de la tarjeta y las guarda en una Google Sheet.
// 1. Creá una hoja de cálculo en Google Sheets → Extensiones → Apps Script.
// 2. Pegá este código y guardá.
// 3. Implementar → Nueva implementación → Tipo "Aplicación web"
//    Ejecutar como: Yo · Quién tiene acceso: Cualquier persona.
// 4. Copiá la URL que termina en /exec y pegala en config.js → sheetsUrl.
// Se crea una pestaña por tipo: "asistencia", "playlist" y "firma".

const COLUMNAS = {
  asistencia: ["fecha", "nombre", "asiste", "restriccion"],
  playlist: ["fecha", "cancion"],
  firma: ["fecha", "nombre", "mensaje"]
};

function doPost(e) {
  const p = e.parameter;
  const tipo = COLUMNAS[p.tipo] ? p.tipo : "otros";
  const cols = COLUMNAS[tipo] || Object.keys(p);
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(tipo);
  if (!hoja) {
    hoja = libro.insertSheet(tipo);
    hoja.appendRow(cols);
    hoja.getRange(1, 1, 1, cols.length).setFontWeight("bold");
  }
  hoja.appendRow(cols.map(c => p[c] || ""));
  return ContentService.createTextOutput("ok");
}
