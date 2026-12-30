# ntren

App móvil personal (Expo) para seguir el plan de ejercicio. Un solo usuario, un solo teléfono.
Se construye por capas: ninguna se abre hasta que la anterior tiene su comprobación hecha.

## Fase 0: problema y postura (cerrada)
- Escena: en el piso, cansado, con el teléfono al lado. En 2 segundos hay que saber qué hacer, cómo hacerlo y cuánto falta.
- **Si el cronómetro o las series marcadas se pierden al bloquear la pantalla, la app no sirve.**
- Postura: **guía, no reta**. Saltarse un día no rompe rachas ni bloquea nada.
- Flujo: plan (propone el día) → sesión de hoy (lista y avance) → detalle (donde se entrena).
- Fuera de alcance: API, base en la nube y cuentas. Costo aceptado: perder el teléfono es perder el historial.

## Fase 1: core (`packages/dominio`)
- Puro: sin framework, sin red, sin reloj. `ahora` y `zona` entran como argumento.
- Toda modificación de una sesión pasa por `aplicar()`. Devuelve `{ ok, errores, avisos, valor }`.
- El descanso se guarda como hora de término, no como contador.
- La letra alterna según lo entrenado, no según el calendario.
- Fuerza atrasada reemplaza una caminata, nunca el cerro ni el descanso. Siempre queda un día entre fuerzas.
- 2 series en las primeras 6 sesiones, luego 3.
- Una sesión cuenta desde la mitad de sus series (o de su tiempo, en caminata y cerro). Con menos, se repite la letra.
- Comprobación: `npm test` y recorrer una semana con `npm run cli`.

## Fase 2: hechos (`src/eventos.js`, `src/carga.js`)
- Se guardan hechos, solo se agregan: `sesion-iniciada`, `serie-hecha`, `serie-deshecha`, `serie-corregida`, `ejercicio-saltado`, `descanso-cortado`, `descanso-extendido`, `sesion-terminada`.
- Avance, letra que toca, series y sugerencias se derivan. No se guardan.
- El primer hecho congela receta, zona y día: cambiar el plan no mueve el histórico.
- La app escribe con `empezar()` y `registrar()`, y guarda el `evento` que devuelven. `iniciar()` y `aplicar()` son internos del core.
- Peso y repeticiones son opcionales. Marcar una serie sin números nunca se rechaza.
- Peso = kilos **en discos** de **una** barra, aunque se usen dos. El peso de la barra se suma al mostrar: mancuerna 2 kg, barra Z 6 kg (aproximados).
- Cada serie guarda también el montaje: `mancuerna`, `par` o `barra-z`. Pesos de montajes distintos no se comparan.
- El equipo es un dato (`src/equipo.js`): 4 discos de 2,5 kg, 4 de 1,5 kg, 2 barras de mancuerna y 1 barra Z. Solo se sugieren cargas que se puedan armar.
- Listo para subir: todas las series al máximo del rango, con el mismo peso, dos veces seguidas. Es sugerencia, no obligación.
- Comprobación: el replay. Lo derivado de los hechos guardados es igual a lo que se vio en vivo.

## Fase 6: tokens (`packages/tokens`)
- Estilo de la guía: burdeo, rojo y rosa, claro y oscuro, tipografía Archivo.
- Los colores se usan por nombre semántico (`card`, `primary-text`), nunca por hex en una pantalla. Si falta una medida, se agrega el token.
- La app lee los tokens directo con `useTema()`. No se usa NativeWind: su versión estable es anterior a React Native 0.88.
- Un par nuevo de texto y fondo se agrega a `PARES_DE_TEXTO`, para que se le exija contraste AA.
- Fases 3 a 5 (API, datos en la nube, sesión) no aplican en esta versión.

## Fase 7: app (`apps/movil`)
- Rutas en `src/app`: `index` (plan), `sesion`, `ejercicio/[id]` (donde se entrena), `ajustes`.
- Todo cambio pasa por `SesionProvider`: primero guarda el hecho en SQLite, después actualiza la pantalla.
- El aviso programado se deduce siempre del estado con `avisoDe()`. Nadie más programa ni cancela notificaciones.
- Android fija sonido y vibración al crear un canal: hay uno por combinación de switches. Cambiar el patrón exige un id de canal nuevo.
- `packages/figuras`: poses y mapa muscular. Devuelve formas, no dibuja.
- `react-native-reanimated` y `react-native-worklets` no se usan, pero se enlazan por `expo-router`: van fijadas a la versión del SDK. Lo vigila `npm run nativas`. Ver `APRENDIZAJES.md`.
- Los archivos `.web.ts` existen solo para revisar pantallas en un navegador.
- Comprobación: una persona, en su teléfono, con la pantalla bloqueada. Ni los tests ni el build la reemplazan.

## Entrega
- Teléfono: Android. App con Expo y build de desarrollo propio (EAS), no Expo Go.
- Builds: perfil `preview` (instalable, funciona sola) y `development` (carga el código desde el computador).
- Repo: **público**, `criworks/ntren`. Nada de claves, correos ni historial de entrenamiento en el código. Builds, credenciales y prueba visual: los hace la persona.
