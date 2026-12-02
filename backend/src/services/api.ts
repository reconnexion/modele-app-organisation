import ApiGateway from 'moleculer-web';
import type { ServiceSchema } from 'moleculer';

const ApiService: ServiceSchema = {
  name: 'api',
  mixins: [ApiGateway],
  settings: {
    server: false,
    routes: [
      {
        path: '/api',
        mappingPolicy: 'restrict',
        bodyParsers: { json: true },
        aliases: {
          'GET /status': 'configuration.status',
          'POST /configure': 'configuration.configure',
          'POST /configure/storage': 'configuration.prepare',
          'PUT /settings': 'configuration.updateSettings'
        },
        // Forwarded to the Pod provider to check the rights of the user
        onBeforeCall(ctx: any, _route: any, req: any) {
          ctx.meta.authorization = req.headers.authorization;
        }
      }
    ]
  }
};

export default ApiService;
