import { send } from './_util.js';

/* 오픈스트리트맵(Overpass)에서 동국대 서울캠퍼스 건물, 출입구, 엘리베이터, 계단을 가져온다.
   키가 필요 없다. 범위는 CAMPUS_BBOX(남,서,북,동)로 바꿀 수 있다. */
const BBOX = process.env.CAMPUS_BBOX || '37.5545,126.9930,37.5620,127.0045';
const Q = `[out:json][timeout:25];
(
  way["building"]["name"](${BBOX});
  relation["building"]["name"](${BBOX});
  node["entrance"](${BBOX});
  node["highway"="elevator"](${BBOX});
  way["highway"="steps"](${BBOX});
  node["amenity"="toilets"]["wheelchair"](${BBOX});
);
out center tags;`;
let cache = null;

export default async function handler(req, res) {
  if (cache && Date.now() - cache.t < 6 * 3600e3) return send(res, 200, cache.body, 86400);
  try {
    const r = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(Q)
    });
    if (!r.ok) throw new Error('overpass ' + r.status);
    const j = await r.json();
    const pt = e => e.center ? [e.center.lat, e.center.lon] : [e.lat, e.lon];
    const buildings = [], features = [];
    for (const e of j.elements) {
      const t = e.tags || {};
      const [lat, lon] = pt(e);
      if (t.building && t.name) buildings.push({ name: t.name, lat, lon, levels: t['building:levels'] || null, wheelchair: t.wheelchair || null, ref: t.ref || t['addr:housenumber'] || null });
      else if (t.entrance) features.push({ kind: 'entrance', lat, lon, wheelchair: t.wheelchair || null, name: t.name || null });
      else if (t.highway === 'elevator') features.push({ kind: 'elevator', lat, lon, name: t.name || null });
      else if (t.highway === 'steps') features.push({ kind: 'steps', lat, lon, ramp: t.ramp || null });
      else if (t.amenity === 'toilets') features.push({ kind: 'toilet', lat, lon, wheelchair: t.wheelchair });
    }
    const body = { source: 'OpenStreetMap', bbox: BBOX, buildings, features, fetchedAt: new Date().toISOString() };
    cache = { t: Date.now(), body };
    send(res, 200, body, 86400);
  } catch (e) {
    send(res, 502, { error: String(e.message || e) });
  }
}
