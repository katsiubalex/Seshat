// Ответ бота на «Старт» (bot/server/worker.mjs): запросы к Telegram подменены.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '..', 'bot', 'server', 'worker.mjs')).href);

async function run(message, { subs, key, photoOk = true } = {}) {
  const w = await load(), calls = [], real = globalThis.fetch, env = { BOT_TOKEN: 't', SUBS: subs };
  globalThis.fetch = async (u, o) => { const m = u.split('/').pop(); calls.push([m, JSON.parse(o.body)]); return Response.json({ ok: m !== 'sendPhoto' || photoOk }); };
  try {
    const r = await w.default.fetch(new Request('https://w.test/hook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': key ?? await w.sign('t') }, body: JSON.stringify({ message }) }), env);
    return { status: r.status, calls };
  } finally { globalThis.fetch = real; }
}
const msg = (text, type = 'private') => ({ text, chat: { id: 7, type }, from: { first_name: '<Аня>' } });

test('на /start бот присылает картинку, имя без разметки и кнопку приложения', async () => {
  const { calls } = await run(msg('/start post'));
  assert.equal(calls.length, 1);
  const [m, b] = calls[0];
  assert.equal(m, 'sendPhoto');
  assert.ok(require('node:fs').existsSync(path.join(__dirname, '..', b.photo.split('/Seshat/')[1])), b.photo);
  assert.ok(b.caption.includes('Привет, &lt;Аня&gt;!') && !b.caption.includes('/stop') && b.caption.length < 1024);
  assert.ok(b.reply_markup.inline_keyboard[0][0].web_app.url.endsWith('/exam/'));
});

test('если картинка не отправилась, приходит текст', async () => {
  assert.deepEqual((await run(msg('/start'), { photoOk: false })).calls.map(c => c[0]), ['sendPhoto', 'sendMessage']);
});

test('чужой запрос отклоняется, в группах бот молчит', async () => {
  const r = await run(msg('/start'), { key: 'x' });
  assert.equal(r.status, 403); assert.equal(r.calls.length, 0);
  assert.equal((await run(msg('/start', 'supergroup'))).calls.length, 0);
});

test('подписка хранит только номер чата, /stop его удаляет', async () => {
  const s = new Map(), subs = { put: async (k, v) => { s.set(k, v); }, delete: async k => { s.delete(k); } };
  const { calls } = await run(msg('/start'), { subs });
  assert.ok(calls[0][1].caption.includes('/stop')); assert.deepEqual([...s], [['7', '1']]);
  await run(msg('/stop'), { subs }); assert.equal(s.size, 0);
});
