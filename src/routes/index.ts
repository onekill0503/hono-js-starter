import { Hono } from 'hono';
import auth from './auth.routes';
import health from './health.routes';
import user from './user.routes';

const routes = new Hono();

routes.route('/auth', auth);
routes.route('/users', user);
routes.route('/health', health);

export default routes;
