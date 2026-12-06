import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

export async function getStaticPaths() {
  const itinerari = await getCollection('itinerari');
  return itinerari.map((entry) => ({
    params: { slug: entry.slug },
    props: { entry },
  }));
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = ({ props }: { props: any }) => {
  const { entry } = props;
  const { data } = entry;
  // 06/12/2026: punti divisi per categoria (cartelle), più i posti di "Vale il viaggio" con coordinate
  const NOMI: Record<string, string> = { vedere: 'Da vedere', dormire: 'Dormire', mangiare: 'Mangiare', esperienze: 'Esperienze', logistica: 'Logistica' };
  const punti: Array<{ cat: string; nome: string; desc: string; lat: number; lng: number }> = [];
  for (const m of (data.mapMarkers || []) as any[])
    punti.push({ cat: m.category || 'vedere', nome: m.label + (m.dayNumber != null ? ' · Giorno ' + m.dayNumber : ''), desc: m.note || '', lat: m.lat, lng: m.lng });
  for (const [k, cat] of [['tappe', 'vedere'], ['dormire', 'dormire'], ['mangiare', 'mangiare']])
    for (const it of ((data.vale && data.vale[k]) || []) as any[])
      if (typeof it.lat === 'number' && typeof it.lng === 'number')
        punti.push({ cat, nome: it.name, desc: [it.location, it.price].filter(Boolean).join(' · '), lat: it.lat, lng: it.lng });

  const placemarks = Object.keys(NOMI)
    .filter((c) => punti.some((p) => p.cat === c))
    .map((c) => `    <Folder>
      <name>${NOMI[c]}</name>
${punti.filter((p) => p.cat === c).map((p) => `      <Placemark>
        <name>${escapeXml(p.nome)}</name>
        <description>${escapeXml(p.desc || data.title + ' — Itinerario Unmarked')}</description>
        <Point><coordinates>${p.lng},${p.lat},0</coordinates></Point>
      </Placemark>`).join('\n')}
    </Folder>`)
    .join('\n');

  const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${escapeXml(data.title)}</name>
    <description>Itinerario Unmarked · ${escapeXml(data.country)} · ${data.duration} giorni</description>
${placemarks}
  </Document>
</kml>`;

  return new Response(kml, {
    headers: {
      'Content-Type': 'application/vnd.google-earth.kml+xml',
      'Content-Disposition': `attachment; filename="${entry.slug}.kml"`,
    },
  });
};
