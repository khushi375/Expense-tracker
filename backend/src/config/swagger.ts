import swaggerJSDoc from 'swagger-jsdoc';
import { env } from './env.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Expense Tracker Pro API',
    version: '1.0.0',
    description: 'Production-ready REST API for Expense Tracker Pro',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api/v1`,
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    env.NODE_ENV === 'production'
      ? './dist/modules/**/*.routes.js'
      : './src/modules/**/*.routes.ts',
    env.NODE_ENV === 'production'
      ? './dist/app.js'
      : './src/app.ts',
  ],
};

export const swaggerSpec = swaggerJSDoc(options);
