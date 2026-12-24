/**
 * A signed-in staff member or agency on made-up answers only: signInAs() seeds an unsigned token and answers EVERY /api request
 * from the table it is given (unknown calls get 404), so nothing reaches the backend behind the dev server.
 */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (type) =>
  `${b64({ alg: 'none' })}.${b64({ userId: 'u1', entityType: type, exp: 4102444800 })}.x`;

export const signInAs = async (page, entityType, answers, name = 'Ama Owusu') => {
  const calls = [];
  await page.addInitScript(
    ([t, type, n]) => {
      localStorage.removeItem('gth:demo');
      localStorage.setItem('gth:hide-demo', '1');
      localStorage.setItem('gth:ui-style-chosen', '1');
      localStorage.setItem('gth:ui-style', 'focused');
      localStorage.setItem('gth:copy-tour-seen', '1');
      localStorage.setItem('th:auth-token', t);
      localStorage.setItem(
        'th:user-profile',
        JSON.stringify({ firstName: n.split(' ')[0], lastName: n.split(' ')[1], entityType: type })
      );
    },
    [token(entityType), entityType, name]
  );
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const url = new URL(route.request().url());
      const key = `${route.request().method()} ${url.pathname.replace(/^\/api/, '')}`;
      calls.push(key + url.search);
      const hit = answers[key];
      const body = typeof hit === 'function' ? hit(url) : hit;
      if (body === undefined)
        return route.fulfill({ status: 404, json: { code: 404, message: 'Not mocked' } });
      return route.fulfill({ json: body });
    }
  );
  return calls;
};
