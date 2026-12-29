'use strict';
// Única fuente de color, tipografía y medidas. Los archivos de generado/ salen de acá: no se editan a mano.
const PALETA = {
  blanco: '#ffffff', tinta: '#261014', burdeo: '#4b0f17', noche: '#1c0b0e', nocheAlta: '#2e1418', nocheLinea: '#51282d',
  rosa50: '#f8ebe7', rosa100: '#fdeee9', rosa200: '#e5cfca', rosa300: '#f3aa9a', rosaCuerpo: '#e3d3cf', cuerpoNoche: '#4b2a2f',
  rojo: '#d3301f', rojoTexto: '#b92817', coral: '#ff7456', ladrillo: '#9c4638', malva: '#71545a', malvaClaro: '#c9a9a8', tintaCoral: '#260a0d', musculoFondo: '#8a4448',
};
const p = PALETA;
// Nombres por uso, no por color: [claro, oscuro].
const SEMANTICOS = {
  background: [p.blanco, p.noche], foreground: [p.tinta, p.rosa50], card: [p.rosa50, p.nocheAlta],
  muted: [p.malva, p.malvaClaro], border: [p.rosa200, p.nocheLinea],
  primary: [p.rojo, p.coral], 'primary-foreground': [p.blanco, p.tintaCoral], 'primary-text': [p.rojoTexto, p.coral],
  hero: [p.burdeo, p.burdeo], 'hero-foreground': [p.rosa100, p.rosa100], 'hero-border': [p.musculoFondo, p.musculoFondo],
  'musculo-principal': [p.rojo, p.coral], 'musculo-ayuda': [p.rosa300, p.ladrillo], 'musculo-reposo': [p.rosaCuerpo, p.cuerpoNoche],
};
// Texto sobre fondo que la app usa de verdad. Los tests exigen contraste AA en cada par.
const PARES_DE_TEXTO = [['foreground', 'background'], ['foreground', 'card'], ['muted', 'background'], ['muted', 'card'], ['primary-foreground', 'primary'], ['primary-text', 'background'], ['primary-text', 'card'], ['hero-foreground', 'hero']];
const FUENTES = { sans: 'Archivo_400Regular', semibold: 'Archivo_600SemiBold', bold: 'Archivo_700Bold' };
// [tamaño, interlineado]. `cronometro` se lee desde el piso, con el teléfono a un brazo de distancia.
const TEXTO = { sm: [14, 20], base: [16, 24], lg: [18, 26], xl: [22, 28], titulo: [30, 34], cronometro: [80, 84] };
const ESPACIO = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 12: 48 };
const RADIO = { sm: 6, md: 8, lg: 16, full: 999 };
// `accion` es el botón de serie hecha: se toca cansado y sin mirar bien.
const TACTIL = { minimo: 48, accion: 72 };
module.exports = { PALETA, SEMANTICOS, PARES_DE_TEXTO, FUENTES, TEXTO, ESPACIO, RADIO, TACTIL };
