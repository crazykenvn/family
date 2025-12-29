import { Sequelize } from 'sequelize';
import config from './config.js';

const sequelize = new Sequelize(config.dbUrl, {
  dialect: 'mysql',
  logging: false
});

export default sequelize;
