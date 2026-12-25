import { expect, test } from 'vitest';
import { isProtectedRoute } from '@/lib/auth/routeGuard';
import { PORTAL_MODULES } from '@/lib/navigation/portalModules';
import { proxyRoutes } from '@/lib/proxy/config';
import { config } from '@/proxy';

test('the Todo page is in the sidebar and needs a sign-in', () => {
  expect(PORTAL_MODULES.map((module) => module.href)).toContain('/todo');
  expect(isProtectedRoute('/todo')).toBe(true);
  expect(config.matcher).toContain('/todo');
});

test('todo requests are sent on to the API', () => {
  expect(proxyRoutes.map((route) => route.prefix)).toContain('/api/todos');
  expect(config.matcher).toEqual(
    expect.arrayContaining(['/api/todos', '/api/todos/:path*']),
  );
});
