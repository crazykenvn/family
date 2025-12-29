import swaggerJsdoc from 'swagger-jsdoc';
import config from '../config/config.js';

const apiBaseUrl =
  process.env.API_BASE_URL || process.env.PUBLIC_BASE_URL || `http://localhost:${config.port}`;

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Family Tree API',
      version: '0.1.0'
    },
    servers: [{ url: apiBaseUrl }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./routes/*.js', './controllers/*.js', './docs/*.yaml']
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
