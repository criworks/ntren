# Aprendizajes del stack

Solo cuando algo sorprendió: estaba roto y no daba error, o la causa no era la obvia.

## Librerías nativas que nadie pidió (2026-12-30)
- **Síntoma:** el build de Android falla en "Run gradlew", sin más detalle.
- **Causa:** `expo-router` declara `react-native-reanimated` y `react-native-worklets` como opcionales, con cualquier versión. npm instaló las más nuevas (4.9.0 y 0.15.0) y Android las enlazó. `expo-modules-core` 58 compila C++ contra worklets 0.13: la 0.15 exige definir `WORKLETS_STABLE_API_TARGET` y corta con `#error`.
- **Por qué no se notaba:** no estaban en `package.json`. Tests, typecheck y bundle no compilan código nativo.
- **Arreglo:** versiones del SDK fijadas en `apps/movil` y en `overrides` de la raíz, para que haya una sola copia.
- **Regla:** `npm run nativas` compara todo lo que Android enlaza con lo que espera el SDK. Al subir de SDK, actualizar también los `overrides`.
