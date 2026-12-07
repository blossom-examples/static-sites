import SwaggerUIBundle from 'swagger-ui-dist/swagger-ui-bundle.js';
import 'swagger-ui-dist/swagger-ui.css';

SwaggerUIBundle({
  dom_id: '#swagger-ui',
  url: '/workshop-v1.json',
  deepLinking: true,
  validatorUrl: null,
});
