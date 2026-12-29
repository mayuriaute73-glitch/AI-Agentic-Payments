import fs from 'fs';

const FILE = 'audit.log';

// Append only: we add lines and never edit or delete old ones
export function audit(action, details = {}) {
  const entry = { at: new Date().toISOString(), action, ...details };
  fs.appendFileSync(FILE, JSON.stringify(entry) + '\n');
}

export function readAudit() {
  if (!fs.existsSync(FILE)) return [];
  return fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
}