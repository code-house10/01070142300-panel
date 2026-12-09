// Restore site content.
//   npm run seed         -> add anything missing (sections, settings, sample articles, first admin)
//   npm run seed:reset   -> overwrite all sections + settings + sample articles with the defaults
// Uses .env.local / .env if present. Stop `npm run dev` first when using the local PGlite database.
import fs from 'node:fs';
import { getRunner, seedContent } from '../lib/db.mjs';

for (const f of ['.env.local', '.env']) if (fs.existsSync(f)) process.loadEnvFile(f);

const reset = process.argv.includes('--reset');
const run = await getRunner(); // creates tables + first admin if needed
await seedContent(run, { reset });
console.log(reset ? 'Content reset to defaults.' : 'Missing content restored.');
process.exit(0);
