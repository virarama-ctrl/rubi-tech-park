import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRouteFromLocation } from './routing';

test('resolves root path to home', () => {
  assert.deepEqual(resolveRouteFromLocation('/', ''), {
    route: 'home',
    queryStr: ''
  });
});

test('resolves existing general privacy policy path and hash', () => {
  assert.deepEqual(resolveRouteFromLocation('/privacy-policy', ''), {
    route: 'privacy-policy',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/privacy-policy/', ''), {
    route: 'privacy-policy',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/', '#/privacy-policy'), {
    route: 'privacy-policy',
    queryStr: ''
  });
});

test('resolves dedicated RUBI MINE privacy policy route with or without trailing slash, query, or hash', () => {
  assert.deepEqual(resolveRouteFromLocation('/privacy-policy/rubi-mine', ''), {
    route: 'privacy-policy/rubi-mine',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/privacy-policy/rubi-mine/', ''), {
    route: 'privacy-policy/rubi-mine',
    queryStr: ''
  });
  assert.deepEqual(
    resolveRouteFromLocation('/privacy-policy/rubi-mine', '', '?utm_source=googleplay'),
    {
      route: 'privacy-policy/rubi-mine',
      queryStr: 'utm_source=googleplay'
    }
  );
  assert.deepEqual(resolveRouteFromLocation('/', '#/privacy-policy/rubi-mine'), {
    route: 'privacy-policy/rubi-mine',
    queryStr: ''
  });
});

test('preserves checkout query parameters from hash deep links', () => {
  assert.deepEqual(
    resolveRouteFromLocation('/', '#/checkout?plan=eservice-booking&leadId=RTP-123'),
    {
      route: 'checkout',
      queryStr: 'plan=eservice-booking&leadId=RTP-123'
    }
  );
});

test('handles admin aliases and unknown subpaths safely', () => {
  assert.equal(resolveRouteFromLocation('/admin', '', '', false).route, 'admin-login');
  assert.equal(resolveRouteFromLocation('/admin', '', '', true).route, 'admin-dashboard');
  assert.equal(resolveRouteFromLocation('/privacy-policy/other-app', '').route, 'not-found');
  assert.equal(resolveRouteFromLocation('/terms-and-conditions/other-app', '').route, 'not-found');
});

test('resolves dedicated RUBI MINE terms & conditions route while preserving general terms route', () => {
  assert.deepEqual(resolveRouteFromLocation('/terms', ''), {
    route: 'terms',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/', '#/terms'), {
    route: 'terms',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/terms-and-conditions/rubi-mine', ''), {
    route: 'terms-and-conditions/rubi-mine',
    queryStr: ''
  });
  assert.deepEqual(resolveRouteFromLocation('/terms-and-conditions/rubi-mine/', ''), {
    route: 'terms-and-conditions/rubi-mine',
    queryStr: ''
  });
  assert.deepEqual(
    resolveRouteFromLocation('/terms-and-conditions/rubi-mine', '', '?utm_source=googleplay'),
    {
      route: 'terms-and-conditions/rubi-mine',
      queryStr: 'utm_source=googleplay'
    }
  );
  assert.deepEqual(resolveRouteFromLocation('/', '#/terms-and-conditions/rubi-mine'), {
    route: 'terms-and-conditions/rubi-mine',
    queryStr: ''
  });
});
