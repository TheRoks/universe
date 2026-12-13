import { serveNoaaKp } from '../../server/noaaKp.js';

export const onRequest = ({ request }) => serveNoaaKp(request);
