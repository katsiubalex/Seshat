// Ответ бота на «Старт» (bot/server/worker.mjs): запросы к Telegram подменены.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '..', 'bot', 'server', 'worker.mjs')).href);

async function run(update, { subs, key, photoOk = true, owner, reply = () => null } = {}) {
  const w = await load(), calls = [], real = globalThis.fetch, env = { BOT_TOKEN: 't', SUBS: subs, OWNER: owner };
  globalThis.fetch = async (u, o) => { const m = u.split('/').pop(); calls.push([m, JSON.parse(o.body)]); return Response.json(reply(m, calls.at(-1)[1]) ?? { ok: m !== 'sendPhoto' || photoOk }); };
  try {
    const r = await w.default.fetch(new Request('https://w.test/hook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': key ?? await w.sign('t') }, body: JSON.stringify('query' in update ? { inline_query: update } : update.data ? { callback_query: update } : { message: update }) }), env);
    return { status: r.status, calls };
  } finally { globalThis.fetch = real; }
}
const msg = (text, type = 'private') => ({ text, chat: { id: 7, type }, from: { first_name: 'Аня' } });

const store = () => { const s = new Map(); return { s, get: async k => s.get(k) ?? null, put: async (k, v) => { s.set(k, v); }, delete: async k => { s.delete(k); }, list: async () => ({ keys: [...s.keys()].map(name => ({ name })), list_complete: true }) }; };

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
  assert.equal(k.url, 'https://t.me/seshat_exam_bot'); assert.ok(!k.web_app);
  assert.ok(r.caption.length < 1024);
});

test('рассылка: спрашивает владельца, шлёт порциями без повторов, отключивших пропускает', async () => {
  const { BATCH } = await load(), subs = store(), got = [];
  for (let i = 1; i <= BATCH + 5; i++) subs.s.set(String(100 + i), '1');
  subs.s.set('90', '0');
  const opt = { subs, owner: '7', reply: (m, b) => { if (m !== 'copyMessage') return null; if (b.chat_id === '103') return { ok: false, error_code: 403 }; got.push(b.chat_id); return { ok: true }; } };
  const ask = (await run({ ...msg('Новый курс'), message_id: 5 }, opt)).calls;
  assert.equal(got.length, 0); assert.match(ask[0][1].text, new RegExp(`Получателей: ${BATCH + 5}\\.`));
  const press = data => run({ id: 'q', data, from: { id: 7 }, message: { message_id: 6, chat: { id: 7 } } }, opt);
  const one = (await press(ask[0][1].reply_markup.inline_keyboard[0][0].callback_data)).calls;
  assert.ok(one.length <= 50); assert.match(one.at(-1)[1].text, /Осталось: 5\./);
  const two = (await press(one.at(-1)[1].reply_markup.inline_keyboard[0][0].callback_data)).calls;
  assert.equal(two.at(-1)[1].text, `Готово. Отправлено: ${BATCH + 4}.`);
  assert.equal(new Set(got).size, BATCH + 4); assert.equal(got.length, BATCH + 4);
  assert.ok(!got.includes('90')); assert.ok(!subs.s.has('103'));
});

test('рассылка: чужой и повторное нажатие ничего не отправляют, при 429 место не теряется', async () => {
  const subs = store(); subs.s.set('101', '1'); subs.s.set('102', '1');
  const q = from => ({ id: 'q', data: 'send:5:0:0', from: { id: from }, message: { message_id: 6, chat: { id: from } } }), names = r => r.calls.map(c => c[0]);
  assert.ok(!names(await run(q(8), { subs, owner: '7' })).includes('copyMessage'));
  assert.ok(!names(await run(q(8), { subs })).includes('copyMessage'));
  assert.ok(!names(await run(q(7), { subs, owner: '7', reply: m => m === 'editMessageText' ? { ok: false } : null })).includes('copyMessage'));
  const r = await run(q(7), { subs, owner: '7', reply: (m, b) => m === 'copyMessage' && b.chat_id === '102' ? { ok: false, error_code: 429, parameters: { retry_after: 9 } } : null });
  assert.equal(r.calls.at(-1)[1].reply_markup.inline_keyboard[0][0].callback_data, 'send:5:101:1');
});

test('число пользователей видит только владелец', async () => {
  const subs = store(); subs.s.set('1', '1'); subs.s.set('2', '0');
  assert.match((await run(msg('/stats'), { subs, owner: '7' })).calls[0][1].text, /бота: 2\nПолучают новости: 1\nОтключили новости: 1/);
  assert.ok(!/Пользователей/.test((await run(msg('/stats'), { subs, owner: '9' })).calls[0][1].text));
  assert.equal((await run(msg('/stats'), { subs })).calls[0][1].text, 'Номер этого чата: 7');
});

const crypto = require('node:crypto');
const signed = (user, date = Math.floor(Date.now() / 1000)) => {
  const p = { auth_date: String(date), query_id: 'x', user: JSON.stringify(user) }, key = crypto.createHmac('sha256', 'WebAppData').update('t').digest();
  return new URLSearchParams({ ...p, hash: crypto.createHmac('sha256', key).update(Object.keys(p).sort().map(k => `${k}=${p[k]}`).join('\n')).digest('hex') }).toString();
};
async function report(fields, { owner = '7', ok = () => true } = {}) {
  const w = await load(), calls = [], real = globalThis.fetch, f = new FormData(); for (const [k, v] of Object.entries(fields)) f.append(k, v);
  globalThis.fetch = async (u, o) => { const m = u.split('/').pop(), b = typeof o.body === 'string' ? JSON.parse(o.body) : Object.fromEntries(o.body); calls.push([m, b]); return Response.json({ ok: ok(m) }); };
  try { const r = await w.default.fetch(new Request('https://w.test/report', { method: 'POST', body: f }), { BOT_TOKEN: 't', OWNER: owner }); return { status: r.status, cors: r.headers.get('access-control-allow-origin'), calls }; } finally { globalThis.fetch = real; }
}
const png = () => new Blob([new Uint8Array(4)], { type: 'image/png' });

test('замечание из приложения приходит владельцу со снимком, местом и именем', async () => {
  const r = await report({ init: signed({ id: 101, first_name: '<Аня>', username: 'anya' }), c: 'osp', n: '11', page: 'Вопрос 11. урок, шаг 5', text: 'a < b', photo: png() }), [[m, b]] = r.calls;
  assert.equal(r.status, 200); assert.equal(r.cors, '*'); assert.equal(m, 'sendPhoto'); assert.equal(b.chat_id, '7'); assert.equal(b.photo.size, 4);
  assert.ok(b.caption.includes('Вопрос 11. урок, шаг 5') && b.caption.includes('a &lt; b') && b.caption.includes('&lt;Аня&gt; @anya') && b.caption.includes('c=osp&amp;q=11&amp;u=101'), b.caption);
  const long = (await report({ init: signed({ id: 102, first_name: 'я'.repeat(200), username: 'u'.repeat(32) }), c: 'osp', n: '11', page: 'п'.repeat(900), text: 'т'.repeat(3000), photo: png() })).calls[0][1].caption;
  assert.ok(long.replace(/<[^>]+>/g, '').length <= 1024);          // предел подписи Telegram
  const t = await report({ init: signed({ id: 103 }), c: 'osp', page: 'x', text: 'y', photo: png() }, { ok: m => m !== 'sendPhoto' });
  assert.deepEqual(t.calls.map(c => c[0]), ['sendPhoto', 'sendMessage']); assert.equal(t.status, 200);
});

test('замечание без подписи Telegram, с чужой или старой подписью не принимается', async () => {
  const good = signed({ id: 104, first_name: 'А' }), old = signed({ id: 104 }, Math.floor(Date.now() / 1000) - 3 * 86400);
  for (const init of ['', good.replace('104', '105'), old]) { const r = await report({ init, page: 'x', text: 'y' }); assert.equal(r.status, 403); assert.equal(r.calls.length, 0); }
  assert.equal((await report({ init: good, page: 'x', text: ' ' })).status, 400);
  assert.equal((await report({ init: good, page: 'x', text: 'y' }, { owner: '' })).status, 503);
  assert.equal((await report({ init: good, page: 'x', text: 'y' })).status, 200);
  assert.equal((await report({ init: good, page: 'x', text: 'y' })).status, 429);
});

test('ответ владельца на замечание уходит отправителю, чужой ответ и обычное сообщение нет', async () => {
  const subs = store(), re = { from: { is_bot: true }, caption_entities: [{ type: 'text_link', url: 'https://katsiubalex.github.io/Seshat/exam/?c=osp&q=11&u=101' }] };
  const m = (o = {}) => ({ ...msg('Спасибо, исправил'), message_id: 5, reply_to_message: re, ...o });
  const a = (await run(m(), { subs, owner: '7' })).calls;
  assert.equal(a[0][1].chat_id, 101); assert.match(a[0][1].text, /Спасибо, исправил/); assert.match(a[1][1].text, /Ответ отправлен/);
  assert.match((await run(m(), { subs, owner: '7', reply: (x, b) => b.chat_id === 101 ? { ok: false } : null })).calls[1][1].text, /не доставлен/);
  assert.ok((await run(m({ reply_to_message: undefined }), { subs, owner: '7' })).calls.every(c => c[1].chat_id === 7));
  assert.ok((await run(m(), { subs, owner: '8' })).calls.every(c => c[1].chat_id === 7));
});
