'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScript } = require('./load_script');

// Mirrors the parts of base.html, login_modal.html and settings_modal.html that
// main.js wires up. (The real page renders either the sign-in modal or the
// settings/status parts, never both; main.js handles each independently.)
const HTML = `<head><meta name="csrf-token" content="tok"></head><body>
  <button id="user-console-button" data-status-url="/database/status/"></button><span id="user-icon"></span><span id="database-status-text"></span>
  <div id="login-modal"><form id="sign-in-form" action="/login/modal/"><input id="login-modal-username"><button id="login-modal-submit">Go</button><p id="loginMessage"></p></form></div>
  <form id="elastic-form" action="/database/">
    <input id="id_datastore_host" name="datastore_host" required>
    <div id="elastic-datastore_host-invalid" class="invalid-feedback"></div>
    <input id="id_datastore_authenticate" name="datastore_authenticate" type="checkbox">
    <div id="opensearch-group">
      <input type="text" id="id_datastore_username" name="datastore_username">
      <input type="password" id="id_datastore_password" name="datastore_password">
    </div>
    <span id="os-username"></span><span id="os-password"></span>
    <button id="elastic-form-save" type="button">Save</button>
  </form>
</body>`;

const pages = [];
// Close each jsdom window so its pending timers (request timeouts) don't outlive the test.
test.afterEach(() => { while (pages.length) pages.pop().window.close(); });

function setup({ fetchImpl } = {}) {
  const calls = [];
  const toasts = [];
  const modal = { hidden: 0 };
  const toast = (type) => (message, length) => toasts.push({ type, message, length });
  const page = loadScript('project/static/js/main.js', {
    html: HTML,
    globals: {
      fetch: fetchImpl || ((...args) => { calls.push(args); return new Promise(() => {}); }),
      // main.js polls the datastore status forever; tests trigger polls by hand.
      setInterval: () => 0,
      bootstrap: {
        Tooltip: class {},
        Modal: class {
          static getOrCreateInstance(selector) {
            calls.push(['instance', selector]);
            return { hide: () => { modal.hidden += 1; } };
          }
        },
      },
      toastError: toast('error'),
      toastSuccess: toast('success'),
      toastWarning: toast('warning'),
      toastInfo: toast('info'),
    },
  });
  pages.push(page);
  return { ...page, calls, toasts, modal, el: (id) => page.document.getElementById(id) };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));
const reply = (status, body, statusText = '') => ({
  ok: status >= 200 && status < 300,
  status,
  statusText,
  json: () => Promise.resolve(body),
});

test('displayMessage maps the message level to the matching toast', () => {
  const { window, toasts } = setup();
  for (const level of ['error', 'success', 'warning', 'anything-else']) window.displayMessage([level, `m-${level}`]);
  assert.deepEqual(toasts.map((t) => t.type), ['error', 'success', 'warning', 'info']);
  assert.ok(toasts.every((t) => t.length === 5000));
});

test('opening the sign-in modal focuses the username field', () => {
  const { window, el, document } = setup();
  el('login-modal').dispatchEvent(new window.Event('shown.bs.modal'));
  assert.equal(document.activeElement, el('login-modal-username'));
});

test('toggleAuthFields enables credentials only when authentication is on', () => {
  const { window, el } = setup();
  const inputs = () => [...window.document.querySelectorAll('#opensearch-group input')];
  assert.ok(inputs().every((i) => i.disabled), 'initial run with auth off');
  assert.equal(el('os-username').hidden, true);
  el('id_datastore_authenticate').checked = true;
  el('id_datastore_authenticate').dispatchEvent(new window.Event('change'));
  assert.ok(inputs().every((i) => !i.disabled));
  assert.equal(el('os-password').hidden, false);
});

test('the datastore status is fetched on load with the CSRF token and shown on the user menu', async () => {
  const requests = [];
  const { el } = setup({
    fetchImpl: (...args) => {
      requests.push(args);
      return Promise.resolve(reply(200, { status: true }));
    },
  });
  await tick();
  assert.equal(requests.length, 1);
  assert.equal(requests[0][0], '/database/status/');
  assert.equal(requests[0][1].method, 'POST');
  assert.equal(requests[0][1].headers['X-CSRFToken'], 'tok');
  assert.ok(el('user-console-button').classList.contains('is-datastore-online'));
  assert.equal(el('database-status-text').textContent, 'Datastore live');
  assert.equal(el('user-console-button').getAttribute('aria-label'), 'User menu. Datastore live.');
});

test('getDatabaseStatus reports offline on a bad status or network failure, and skips hidden tabs', async () => {
  let mode = 'bad';
  const requests = [];
  const { window, el, document } = setup({
    fetchImpl: () => {
      requests.push(mode);
      if (mode === 'bad') return Promise.resolve(reply(500, null));
      if (mode === 'down') return Promise.reject(new Error('down'));
      return Promise.resolve(reply(200, { status: false }));
    },
  });
  await tick(); // the poll made on load
  assert.equal(el('database-status-text').textContent, 'Status unavailable');
  assert.ok(el('user-console-button').classList.contains('is-datastore-offline'));

  mode = 'offline';
  window.getDatabaseStatus();
  await tick();
  assert.equal(el('database-status-text').textContent, 'Datastore offline');

  mode = 'down';
  window.getDatabaseStatus();
  await tick();
  assert.equal(el('database-status-text').textContent, 'Status unavailable');

  Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  window.getDatabaseStatus();
  assert.equal(requests.length, 3, 'no request from a backgrounded tab');
});

test('updateDatastoreStatus ignores a repeated state and a page without the status chip', () => {
  const { window, el, document } = setup();
  window.updateDatastoreStatus(true);
  el('user-console-button').setAttribute('aria-label', 'sentinel');
  window.updateDatastoreStatus(true);
  assert.equal(el('user-console-button').getAttribute('aria-label'), 'sentinel', 'identical state not re-applied');
  el('database-status-text').remove();
  window.updateDatastoreStatus(false);
  assert.ok(el('user-icon').classList.contains('is-datastore-offline'));
  assert.ok(!el('user-icon').classList.contains('is-datastore-online'));
  el('user-icon').remove();
  window.updateDatastoreStatus(true); // no throw
  assert.ok(document);
});

test('sign-in shows the server message on failure and restores the button', async () => {
  const { window, el } = setup({
    fetchImpl: (url) => (String(url).endsWith('/database/status/')
      ? new Promise(() => {})
      : Promise.resolve(reply(200, { success: false, message: 'Bad password' }))),
  });
  el('sign-in-form').dispatchEvent(new window.Event('submit', { cancelable: true }));
  assert.equal(el('login-modal-submit').disabled, true);
  await tick();
  assert.equal(el('loginMessage').textContent, 'Bad password');
  assert.equal(el('login-modal-submit').disabled, false);
  assert.equal(el('login-modal-submit').innerHTML, 'Go');
});

test('sign-in tells the user when the request itself fails', async () => {
  const { window, el } = setup({
    fetchImpl: (url) => (String(url).endsWith('/database/status/')
      ? new Promise(() => {})
      : Promise.reject(new Error('down'))),
  });
  el('sign-in-form').dispatchEvent(new window.Event('submit', { cancelable: true }));
  await tick();
  assert.match(el('loginMessage').textContent, /try again/);
  assert.equal(el('login-modal-submit').disabled, false);
});

// A settings page whose save requests are held until the test answers them.
function savePage() {
  const saves = [];
  const page = setup({
    fetchImpl: (url, opts) => {
      if (String(url).endsWith('/database/status/')) return new Promise(() => {});
      let resolve;
      let reject;
      const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
      saves.push({ url, opts, resolve, reject });
      return promise;
    },
  });
  page.el('id_datastore_host').value = 'es';
  return { ...page, saves };
}
const clickSave = ({ window, el }) => el('elastic-form-save').dispatchEvent(new window.Event('click', { cancelable: true }));

test('saving an invalid form only flags it for validation', () => {
  const page = savePage();
  page.el('id_datastore_host').value = '';
  clickSave(page);
  assert.equal(page.saves.length, 0);
  assert.ok(page.el('elastic-form').classList.contains('was-validated'));
});

test('a successful save closes the modal, clears the password and restores the button', async () => {
  const page = savePage();
  page.el('id_datastore_authenticate').checked = true;
  page.el('id_datastore_authenticate').dispatchEvent(new page.window.Event('change'));
  page.el('id_datastore_password').value = 'secret';
  clickSave(page);
  assert.equal(page.el('elastic-form-save').disabled, true);
  assert.match(page.el('elastic-form-save').innerHTML, /Checking connection/);

  assert.equal(page.saves.length, 1);
  const [{ url, opts }] = page.saves;
  assert.equal(url, 'https://localhost/database/');
  assert.equal(opts.method, 'POST');
  assert.equal(opts.headers['X-CSRFToken'], 'tok');
  assert.equal(opts.body.get('datastore_host'), 'es');
  assert.equal(opts.body.get('datastore_password'), 'secret');

  page.saves[0].resolve(reply(200, { messages: [] }));
  await tick();
  assert.equal(page.toasts[0].message, 'Saved Datastore settings');
  assert.equal(page.modal.hidden, 1);
  assert.equal(page.el('id_datastore_password').value, '');
  assert.equal(page.el('elastic-form-save').disabled, false);
  assert.equal(page.el('elastic-form-save').innerHTML, 'Save');
});

test('a save answered with messages shows them instead of closing the modal', async () => {
  const page = savePage();
  clickSave(page);
  page.saves[0].resolve(reply(200, { messages: [['error', 'no route']] }));
  await tick();
  assert.deepEqual(page.toasts.map((t) => t.message), ['no route']);
  assert.equal(page.modal.hidden, 0);
  assert.equal(page.el('elastic-form-save').disabled, false);
});

test('a 400 save marks the offending field; form-level and other errors are toasted', async () => {
  const page = savePage();
  clickSave(page);
  page.saves[0].resolve(reply(400, {
    datastore_host: [{ message: 'unreachable' }],
    __all__: [{ message: 'bad combination' }],
  }));
  await tick();
  assert.equal(page.el('elastic-datastore_host-invalid').textContent, 'unreachable');
  assert.ok(page.el('id_datastore_host').classList.contains('is-invalid'));
  assert.equal(page.toasts.at(-1).message, 'bad combination');

  clickSave(page);
  assert.ok(!page.el('id_datastore_host').classList.contains('is-invalid'), 'old errors cleared on resubmit');
  page.saves[1].resolve(reply(500, null, 'Server Error'));
  await tick();
  assert.equal(page.toasts.at(-1).message, 'Error 500: Server Error');
});

test('a save that times out or cannot connect is toasted', async () => {
  const page = savePage();
  clickSave(page);
  page.saves[0].reject(Object.assign(new Error('timed out'), { name: 'TimeoutError' }));
  await tick();
  assert.equal(page.toasts.at(-1).message, 'Error saving datastore settings: the request timed out');

  clickSave(page);
  page.saves[1].reject(new Error('Failed to fetch'));
  await tick();
  assert.equal(page.toasts.at(-1).message, 'Error saving datastore settings: Failed to fetch');
  assert.equal(page.el('elastic-form-save').disabled, false);
});
