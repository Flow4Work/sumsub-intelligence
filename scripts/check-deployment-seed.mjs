import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const seed = new DatabaseSync(fileURLToPath(new URL('../seed/workspace.sqlite', import.meta.url)), { readOnly: true });
try {
  if (seed.prepare('SELECT 1 FROM sessions LIMIT 1').get()) {
    throw new Error('The deployment seed must not contain workspace sessions.');
  }
} finally {
  seed.close();
}
