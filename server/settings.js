import { readState, writeState } from './store.js';
import fs from 'fs';
import { z } from 'zod';
import { audit } from './audit.js';

const read = () => JSON.parse(readState());
const money = z.number({ error: 'Fill every box with a number' })
  .min(0, 'Amounts cannot be negative').max(10_000_000, 'Amount is too large');

// minConfidence is not here on purpose: the screen cannot weaken that check
const settingsSchema = z.object({
  weeklyCap: money,
  cashReserve: money,
  cashBalance: money,
  autoPayLimit: money
});

export function addSettingsRoutes(app, requireOwner) {
  app.get('/api/settings', requireOwner, (req, res) => res.json(read().settings));

  app.post('/api/settings', requireOwner, (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

    const db = read();
    const before = db.settings;
    db.settings = { ...before, ...parsed.data };
    writeState(JSON.stringify(db, null, 2));
    audit('SETTINGS_CHANGED', { before, after: db.settings });
    res.json(db.settings);
  });
}
