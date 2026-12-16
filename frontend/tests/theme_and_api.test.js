import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ULPIN_BASE_LENGTH,
  describeValidation,
  floorLabel,
  formatInr,
  splitUlpin,
  unitHatch,
} from '../src/theme.js';
import { toFeatureCollection, validateUlpin } from '../src/api.js';

describe('theme ULPIN & formatting helpers', () => {
  it('splits 14-character 2D ULPIN into four base segments', () => {
    const parts = splitUlpin('KA0501GR9M3VRQ');
    assert.equal(parts.length, 4);
    assert.deepEqual(
      parts.map((p) => [p.key, p.value]),
      [
        ['state', 'KA'],
        ['district', '05'],
        ['area', '01'],
        ['building', 'GR9M3VRQ'],
      ],
    );
    assert.equal(
      parts.reduce((sum, p) => sum + p.digits, 0),
      ULPIN_BASE_LENGTH,
    );
  });

  it('splits 18-character 3D ULPIN with extension flags on floor and room', () => {
    const parts = splitUlpin('KA0501GR9M3VRQ0402');
    assert.equal(parts.length, 6);
    assert.equal(parts[4].value, '04');
    assert.equal(parts[4].extension, true);
    assert.equal(parts[5].value, '02');
    assert.equal(parts[5].extension, true);
  });

  it('formats INR amounts and floor labels', () => {
    assert.equal(formatInr(null), '—');
    assert.equal(formatInr(12500000), '₹1.25 Cr');
    assert.equal(formatInr(450000), '₹4.50 L');
    assert.equal(floorLabel(0), 'Ground');
    assert.equal(floorLabel(4), 'Level 4');
    assert.equal(unitHatch('commercial'), 'hatch-diagonal');
  });
});

describe('api helpers', () => {
  it('converts building records into a GeoJSON FeatureCollection', () => {
    const fc = toFeatureCollection([
      {
        osm_id: 'way/1',
        name: 'Tower A',
        levels: 5,
        building_type: 'commercial',
        footprint: { type: 'Polygon', coordinates: [[[77.5, 12.9], [77.51, 12.9], [77.51, 12.91], [77.5, 12.9]]] },
      },
    ]);
    assert.equal(fc.type, 'FeatureCollection');
    assert.equal(fc.features.length, 1);
    assert.equal(fc.features[0].id, 'way/1');
  });

  it('calls /api/validate with URL-encoded ULPIN', async () => {
    const originalFetch = globalThis.fetch;
    let calledUrl = null;
    globalThis.fetch = async (url) => {
      calledUrl = url;
      return {
        ok: true,
        json: async () => ({ valid: true, registered: false }),
      };
    };
    try {
      const res = await validateUlpin('KA0501GR9M3VRQ');
      assert.equal(calledUrl, '/api/validate/KA0501GR9M3VRQ');
      assert.equal(res.valid, true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('ULPIN validation status classification', () => {
  it('distinguishes malformed, unregistered, and registered ULPINs', () => {
    const malformed = describeValidation({
      valid: false,
      registered: false,
      error: 'bad length',
    });
    assert.equal(malformed.tone, 'malformed');
    assert.match(malformed.label, /Malformed/i);

    const unknown = describeValidation({
      valid: true,
      registered: false,
      parsed: { kind: '3d', state_code: 'KA', district_code: '05', area_code: '01' },
    });
    assert.equal(unknown.tone, 'unknown');
    assert.match(unknown.label, /Not registered/i);

    const registered = describeValidation({
      valid: true,
      registered: true,
      osm_id: 'way/1',
      parsed: { kind: '2d', state_code: 'KA', district_code: '05', area_code: '01' },
    });
    assert.equal(registered.tone, 'registered');
    assert.match(registered.label, /Registered/i);
  });
});
