// Ответ бота на «Старт» (bot/server/worker.mjs): запросы к Telegram подменены.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '..', 'bot', 'server', 'worker.mjs')).href);

async function run(update, { subs, key, photoOk = true } = {}) {
  const w = await load(), calls = [], real = globalThis.fetch, env = { BOT_TOKEN: 't', SUBS: subs };
  globalThis.fetch = async (u, o) => { const m = u.split('/').pop(); calls.push([m, JSON.parse(o.body)]); return Response.json({ ok: m !== 'sendPhoto' || photoOk }); };
  try {
    const r = await w.default.fetch(new Request('https://w.test/hook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': key ?? await w.sign('t') }, body: JSON.stringify('query' in update ? { inline_query: update } : update.data ? { callback_query: update } : { message: update }) }), env);
    return { status: r.status, calls };
  } finally { globalThis.fetch = real; }
}
const msg = (text, type = 'private') => ({ text, chat: { id: 7, type }, from: { first_name: 'Аня' } });

const store = () => { const s = new Map(); return { s, get: async k => s.get(k) ?? null, put: async (k, v) => { s.set(k, v); } }; };

test('на /start бот присылает картинку и кнопку каждого курса приложения', async () => {
  const { calls } = await run(msg('/start post')), [m, b] = calls[0], root = path.join(__dirname, '..');
  assert.equal(calls.length, 1); assert.equal(m, 'sendPhoto');
  assert.ok(fs.existsSync(path.join(root, b.photo.split('/Seshat/')[1])), b.photo);
  assert.ok(b.caption.length < 1024 && !b.caption.includes('/stop') && !b.caption.includes('напишу'));
  const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'exam', 'js', 'data.js'), 'utf8'), box);
  const C = box.window.SESHAT_EXAM.courses, ids = b.reply_markup.inline_keyboard.flat().map(x => new URL(x.web_app.url).searchParams.get('c'));
  assert.equal(ids.join(), C.map(c => c.id).join());
  assert.ok(b.caption.includes(C.reduce((n, c) => n + c.q.length, 0) + ' вопросов'));
});

test('если картинка не отправилась, приходит текст', async () => {
  assert.deepEqual((await run(msg('/start'), { photoOk: false })).calls.map(c => c[0]), ['sendPhoto', 'sendMessage']);
});

test('чужой запрос отклоняется, в группах бот молчит', async () => {
  const r = await run(msg('/start'), { key: 'x' });
  assert.equal(r.status, 403); assert.equal(r.calls.length, 0);
  assert.equal((await run(msg('/start', 'supergroup'))).calls.length, 0);
});

test('новости: включаются на «Старт», отключаются в настройках, повторный «Старт» их не включает', async () => {
  const subs = store(), press = data => run({ id: 'q', data, message: { message_id: 3, chat: { id: 7 } } }, { subs });
  assert.ok((await run(msg('/start'), { subs })).calls[0][1].caption.includes('напишу сюда'));
  assert.deepEqual([...subs.s], [['7', '1']]);
  const b = (await run(msg('/settings'), { subs })).calls[0][1];
  assert.deepEqual(b.reply_markup.inline_keyboard[0].map(x => x.callback_data), ['news:1', 'news:0']);
  assert.equal(subs.s.get('7'), '1');                  // сама команда ничего не меняет
  assert.ok(!/отключены|включены/.test(b.text));       // и не утверждает состояние по устаревшему чтению
  const r = await press('news:0');
  assert.deepEqual(r.calls.map(c => c[0]), ['answerCallbackQuery', 'editMessageText']); assert.match(r.calls[1][1].text, /отключены/);
  await run(msg('/start'), { subs }); assert.equal(subs.s.get('7'), '0');
  await press('news:1'); assert.equal(subs.s.get('7'), '1');
  await press('news:x'); assert.equal(subs.s.get('7'), '1');
  await run(msg('/stop'), { subs }); assert.equal(subs.s.get('7'), '0');
});

test('пост по имени бота: картинка на месте, кнопка ведёт в чат, а не в приложение', async () => {
  const [[m, b]] = (await run({ id: 'i', query: '' })).calls, r = b.results[0];
  assert.equal(m, 'answerInlineQuery'); assert.equal(b.inline_query_id, 'i');
  assert.ok(fs.existsSync(path.join(__dirname, '..', r.photo_url.split('/Seshat/')[1])));
  const k = r.reply_markup.inline_keyboard[0][0];
  assert.equal(k.url, 'https://t.me/seshat_exam_bot?start=post'); assert.ok(!k.web_app);
  assert.ok(r.caption.length < 1024);
});
