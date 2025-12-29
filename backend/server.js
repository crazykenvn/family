import config from './config/config.js';
import app from './app.js';
import sequelize from './config/db.js';
import { initModels } from './models/index.js';

const start = async () => {
  initModels();
  try {
    await sequelize.authenticate();
    console.log('Database connection established');

    if (config.dbSync) {
      await sequelize.sync();
      console.log('Database schema synced');
    }
  } catch (err) {
    console.error('Database connection failed', err);
  }

  const port = config.port;
  app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });
};

start();
