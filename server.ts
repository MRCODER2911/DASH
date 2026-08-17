import 'dotenv/config';

import app from './app.js';
import { testDatabaseConnection } from './config/database.js';

const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  try {
    await testDatabaseConnection();

    app.listen(PORT, () => {
      console.log(
        `Security Pulse API running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      'Failed to start Security Pulse API:',
      error
    );

    process.exit(1);
  }
}

startServer();