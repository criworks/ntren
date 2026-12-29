# ntren

App personal para entrenar fuerza en casa. Expo, sin servidor: todo queda en el teléfono.

## Instalar en Android

Necesitas Node 22, Git y una cuenta en expo.dev.

```bash
git clone https://github.com/criworks/ntren
cd ntren
npm install
cd apps/movil
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

`init` agrega el identificador del proyecto a `app.json`: guarda ese cambio en Git.
Al terminar, el build entrega un enlace y un código QR para instalar la app.

## Desarrollo

```bash
npm test            # reglas, figuras y contraste de colores
npm run typecheck
npm run cli         # recorre el plan sin pantallas
```

El mapa muscular usa trazos de react-native-body-highlighter (MIT). Ver `packages/figuras/LICENCIA-MAPA.txt`.
