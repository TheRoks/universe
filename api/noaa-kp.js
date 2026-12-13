import { serveNoaaKp } from '../server/noaaKp.js';

export default { fetch: (request) => serveNoaaKp(request) };
