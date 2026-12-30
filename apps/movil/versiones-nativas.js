'use strict';
// npm instala solo las dependencias opcionales de expo-router, en su versión más nueva, y Android las compila igual.
// Un typecheck o un bundle no lo notan: falla recién en Gradle. Acá se compara todo lo que se enlaza con lo que espera este SDK.
const { execFileSync } = require('node:child_process');
const { existsSync } = require('node:fs');
const path = require('node:path');
const semver = require('semver');
const esperadas = require('expo/bundledNativeModules.json');
const cli = path.join(path.dirname(require.resolve('expo-modules-autolinking/package.json', { paths: [path.dirname(require.resolve('expo/package.json'))] })), 'bin/expo-modules-autolinking.js');
const { dependencies } = JSON.parse(execFileSync(process.execPath, [cli, 'react-native-config', '--json', '--platform', 'android'], { cwd: __dirname, encoding: 'utf8' }));
const nombres = Object.keys(dependencies);
if (!nombres.includes('react-native-svg')) throw new Error('El enlazado no devolvió las librerías esperadas: esta comprobación no está midiendo nada.');
const malas = nombres.flatMap((n) => {
  const v = require(path.join(dependencies[n].root, 'package.json')).version, r = esperadas[n];
  // Una segunda copia en la raíz la usaría el JavaScript de Expo, contra el código nativo de la primera.
  const raiz = path.join(__dirname, '../../node_modules', n, 'package.json'), local = path.join(__dirname, 'node_modules', n, 'package.json');
  if (existsSync(raiz) && existsSync(local)) return [`${n} está instalada dos veces`];
  return r && !semver.satisfies(v, r) ? [`${n} ${v}, se espera ${r}`] : [];
});
if (malas.length) { console.error(`Versiones nativas fuera del SDK:\n  ${malas.join('\n  ')}`); process.exit(1); }
console.log(`${nombres.length} librerías nativas en la versión del SDK`);
