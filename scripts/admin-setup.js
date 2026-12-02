import { createInterface } from 'node:readline/promises';
import { openDatabase, upsertAdminUser } from '../server/db.js';

async function main() {
  const args = new Map();
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith('--')) {
      const [k, v] = arg.slice(2).split('=');
      args.set(k, v ?? process.argv[i + 1]);
    }
  }

  let username = args.get('username') || process.env.ADMIN_INITIAL_USERNAME || '';
  let password = args.get('password') || process.env.ADMIN_INITIAL_PASSWORD || '';

  if (!username || !password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    try {
      if (!username)
        username = (await rl.question('Owner username (default: sarfaraj): ')).trim() || 'sarfaraj';
      if (!password) password = await rl.question('Owner password (min 10 chars): ');
    } finally {
      rl.close();
    }
  }

  if (username.length < 2) {
    console.error('Username must be at least 2 characters.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('Password must be at least 10 characters.');
    process.exit(1);
  }

  const { db, dbPath } = openDatabase();
  try {
    const res = upsertAdminUser(db, username, password);
    console.log(
      `${res.created ? 'Created' : 'Updated'} owner account "${res.username}" in ${dbPath}.`,
    );
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
