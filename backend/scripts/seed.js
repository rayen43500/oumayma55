import 'dotenv/config';
import { connectDB } from '../config/db.js';
import { runSeed } from '../seed/seedData.js';

const seed = async () => {
  await connectDB();
  await runSeed({ force: true });
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
