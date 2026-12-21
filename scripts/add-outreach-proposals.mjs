// Shortlists the creators that have a drafted collaboration idea and adds one "To Contact" outreach draft
// per creator to the workspace database and the deployment seed. Drafts are proposals only: nothing has
// been sent and no work has been done. Safe to re-run.
// usage (from the clone root): node scripts/add-outreach-proposals.mjs
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { proposalCreatorIds, collabProposal, outreachProposal } from '../src/lib/collab-proposals.ts';

const BRAND = "Sumsub";
const targets = ['data/workspace.sqlite', 'seed/workspace.sqlite'].filter(existsSync);
const base = Date.now();
for (const file of targets) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=8000');
  const rows = db.prepare("SELECT id,parent,fields FROM entries WHERE kind='outreach' AND deleted=0").all().filter(r => { try { return JSON.parse(r.fields).source === 'collab-proposal'; } catch { return false; } });
  db.exec('BEGIN IMMEDIATE');
  try {
    const remove = db.prepare('DELETE FROM entries WHERE id=?');
    for (const r of rows) remove.run(r.id);
    const creators = db.prepare("SELECT id,fields FROM entries WHERE kind='creator' AND deleted=0").all().map(r => ({ id: r.id, fields: JSON.parse(r.fields) }));
    const seen = new Set(); let rank = 0;
    for (const channelId of proposalCreatorIds) {
      const matches = creators.filter(c => c.fields.channelId === channelId && c.fields.scoutProgram && !seen.has(c.id));
      if (!matches.length) { console.log(`  ${file}: no creator for ${channelId}`); continue; }
      const lead = matches[0]; matches.forEach(c => seen.add(c.id));
      const e = { id: lead.id, fields: lead.fields };
      const message = lead.fields.market === 'KR' ? outreachProposal.ko(lead.fields.name, BRAND, collabProposal(e, lead.fields.category, true)) : outreachProposal.en(lead.fields.name, BRAND, collabProposal(e, lead.fields.category, false));
      const messageKo = outreachProposal.ko(lead.fields.name, BRAND, collabProposal(e, lead.fields.category, true));
      const now = new Date(base - rank * 1000).toISOString(); rank++;
      const fields = { name: lead.fields.name, status: 'To Contact', contact: '', message, messageKo, source: 'collab-proposal' };
      db.prepare('INSERT INTO entries (id,kind,parent,fields,created,updated,deleted) VALUES (?,?,?,?,?,?,0)').run(randomUUID(), 'outreach', lead.id, JSON.stringify(fields), now, now);
      for (const c of matches) db.prepare('UPDATE entries SET fields=?,updated=? WHERE id=?').run(JSON.stringify({ ...c.fields, shortlist: 'yes' }), now, c.id);
    }
    if (file.startsWith('seed/')) db.exec('DELETE FROM sessions');
    db.exec('COMMIT');
    console.log(`${file}: replaced ${rows.length} drafts, wrote ${rank} outreach drafts`);
  } catch (error) { db.exec('ROLLBACK'); throw error; } finally { db.close(); }
}
