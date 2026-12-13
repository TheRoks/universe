export const noaaKpEndpoint = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';

export const serveNoaaKp = async (request, read = fetch) => {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });

  try {
    const upstream = await read(noaaKpEndpoint, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(7000),
    });
    if (!upstream.ok) throw new Error('NOAA feed unavailable');
    const data = await upstream.json();
    if (!Array.isArray(data)) throw new Error('Unexpected NOAA response');
    return Response.json(data, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
  } catch {
    return Response.json({ error: 'NOAA feed unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};
