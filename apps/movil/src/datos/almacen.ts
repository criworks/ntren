import * as SQLite from 'expo-sqlite';
import type { Evento } from '@ntren/dominio';

const db = SQLite.openDatabaseSync('ntren.db');
// Solo se agregan hechos. La clave impide escribir dos veces el mismo, por ejemplo con un doble toque.
db.execSync(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS eventos (sesion_id TEXT NOT NULL, n INTEGER NOT NULL, json TEXT NOT NULL, PRIMARY KEY (sesion_id, n)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS valores (clave TEXT PRIMARY KEY NOT NULL, json TEXT NOT NULL);`);

export const leerEventos = (): Evento[] => db.getAllSync<{ json: string }>('SELECT json FROM eventos ORDER BY sesion_id, n').map((f) => JSON.parse(f.json));
export const guardarEvento = (e: Evento) => { db.runSync('INSERT INTO eventos (sesion_id, n, json) VALUES (?, ?, ?)', e.sesionId, e.n, JSON.stringify(e)); };
export const leerValor = (clave: string): unknown => { const f = db.getFirstSync<{ json: string }>('SELECT json FROM valores WHERE clave = ?', clave); return f ? JSON.parse(f.json) : null; };
export const guardarValor = (clave: string, v: unknown) => { db.runSync('INSERT OR REPLACE INTO valores (clave, json) VALUES (?, ?)', clave, JSON.stringify(v)); };
