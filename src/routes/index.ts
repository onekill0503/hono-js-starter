import { Hono } from 'hono';
import type { AppEnv } from '../types/context';
import auth from './auth.routes';
import health from './health.routes';
import user from './user.routes';

const routes = new Hono<AppEnv>();

routes.route('/auth', auth);
routes.route('/users', user);
routes.route('/health', health);

export default routes;
