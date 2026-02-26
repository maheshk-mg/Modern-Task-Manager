const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Manager API',
      version: '1.0.0',
      description: 'Multi-user Task Manager REST API with JWT auth, validation, pagination, and filtering.',
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token from login/register',
        },
      },
    },
    security: [],
  },
  apis: ['./src/routes/*.js'],
};

const spec = swaggerJsdoc(options);
module.exports = spec;
