import { cpSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { openDatabase, resolveStoragePaths } from '../server/db.js';

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outDir = path.resolve('backups', `absm-backup-${stamp}`);
mkdirSync(outDir, { recursive: true });

const { dbPath, uploadsDir } = resolveStoragePaths();
const { db } = openDatabase();
try {
  const backupDbFile = path.join(outDir, 'absm.sqlite');
  db.exec(`VACUUM INTO '${backupDbFile.replace(/'/g, "''")}';`);
} finally {
  db.close();
}

if (existsSync(uploadsDir)) {
  cpSync(uploadsDir, path.join(outDir, 'uploads'), { recursive: true });
}

console.log(`Backup written to ${outDir} (database from ${dbPath}).`);
