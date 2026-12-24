/* Чат бота @seshat_exam_bot: приветствие с выбором экзамена и настройка новостей. Запуск: README.md рядом.
   Секрет BOT_TOKEN обязателен. Хранилище SUBS: номер чата → '1' (новости включены) или '0' (отключены); там же номера заявок.
   Секрет OWNER: номер чата владельца. Только ему доступны рассылка и /stats, ему же приходят замечания из приложения. */
const SITE = 'https://katsiubalex.github.io/Seshat/';
const COURSES = [['opv', 'Природные воды'], ['osv', 'Сточные воды'], ['evv', 'Эксплуатация ВиВ'], ['rvv', 'Региональные вопросы'], ['eco', 'Экономика'], ['osp', 'Организация стройки']];
const pairs = a => a.flatMap((x, i) => i % 2 ? [] : [a.slice(i, i + 2)]);
export const keyboard = { inline_keyboard: pairs(COURSES.map(([id, text]) => ({ text, web_app: { url: `${SITE}exam/?c=${id}` } }))) };

export const greeting = subs => `<b>Вытянули билет. Что отвечать?</b>

Здесь 295 вопросов по водоснабжению и водоотведению. К каждому есть план ответа, схема и короткий урок.${subs ? ' О новом в боте напишу сюда же.' : ''}

Какой экзамен сдаёте?`;

/* состояние не показываем: хранилище может около минуты отдавать старое значение, и бот сообщил бы неправду */
const ask = {
  text: 'Присылать сюда новости бота?',
  reply_markup: { inline_keyboard: [[{ text: 'Присылать', callback_data: 'news:1' }, { text: 'Не присылать', callback_data: 'news:0' }]] }
};
const settings = on => ({
  text: on ? 'Новости бота включены.' : 'Новости бота отключены.',
  reply_markup: { inline_keyboard: [[{ text: on ? 'Отключить новости' : 'Включить новости', callback_data: on ? 'news:0' : 'news:1' }]] }
});

/* подпись запросов Telegram выводится из токена, чтобы не заводить второй секрет */
export async function sign(token) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('webhook:' + token));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function call(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

/* отметка дублируется в metadata: так весь список читается одним запросом */
const mark = (env, id, v) => env.SUBS.put(String(id), v, { metadata: { v } });

async function people(env) {
  const all = []; let cursor;
  do {
    const p = await env.SUBS.list({ cursor });
    for (const k of p.keys) if (/^\d+$/.test(k.name)) all.push({ id: k.name, on: (k.metadata?.v ?? await env.SUBS.get(k.name)) === '1' });
    cursor = p.list_complete ? null : p.cursor;
  } while (cursor);
  return all;
}

/* на бесплатном тарифе один запуск делает не больше 50 запросов к Telegram, поэтому рассылка идёт порциями */
export const BATCH = 40;
const isOwner = (id, env) => !!env.OWNER && String(id) === env.OWNER.trim();
const sendButton = (text, msg, after, sent) => ({ inline_keyboard: [[{ text, callback_data: `send:${msg}:${after}:${sent}` }]] });

async function offer(m, env) {
  const n = (await people(env)).filter(p => p.on).length, k = sendButton('Отправить всем', m.message_id, 0, 0);
  k.inline_keyboard[0].push({ text: 'Не отправлять', callback_data: 'send:no' });
  return call(env, 'sendMessage', { chat_id: m.chat.id, reply_parameters: { message_id: m.message_id }, text: `Отправить это подписчикам? Получателей: ${n}.`, reply_markup: k });
}

/* продолжение записано в кнопке: номер последнего получателя и число отправленных */
async function broadcast(q, env) {
  const chat_id = q.message.chat.id, message_id = q.message.message_id, edit = (text, reply_markup) => call(env, 'editMessageText', { chat_id, message_id, text, reply_markup });
  if (q.data === 'send:no') return edit('Не отправлено.');
  const [, msg, after, was] = q.data.split(':').map(Number);
  /* второе нажатие той же кнопки не меняет текст, Telegram отвечает ошибкой, и повторной отправки нет */
  if (!(await edit(`Отправляю. Уже отправлено: ${was}.`)).ok) return;
  const todo = (await people(env)).filter(p => p.on && Number(p.id) > after).sort((a, b) => a.id - b.id);
  let sent = was, last = after, done = 0, note = '';
  for (const p of todo.slice(0, BATCH)) {
    const r = await call(env, 'copyMessage', { chat_id: p.id, from_chat_id: chat_id, message_id: msg });
    if (r.error_code === 429) { note = ` Telegram просит подождать ${r.parameters?.retry_after ?? 30} с.`; break; }
    if (r.ok) sent++; else if (r.error_code === 403) await env.SUBS.delete(p.id);   // бот заблокирован
    last = p.id; done++;
  }
  const left = todo.length - done;
  return left ? edit(`Отправлено: ${sent}. Осталось: ${left}.${note}`, sendButton('Продолжить', msg, last, sent)) : edit(`Готово. Отправлено: ${sent}.`);
}

async function stats(id, env) {
  const all = env.SUBS ? await people(env) : [], on = all.filter(p => p.on).length;
  return call(env, 'sendMessage', { chat_id: id, text: `Пользователей бота: ${all.length}\nПолучают новости: ${on}\nОтключили новости: ${all.length - on}` });
}

/* замечания из приложения. Имя и номер берутся только из данных, подписанных Telegram, подделать их нельзя */
const hmac = async (key, s) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(s)));
export async function person(init, token, now = Date.now()) {
  const p = new URLSearchParams(init), hash = p.get('hash'); p.delete('hash');
  const text = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n'), sum = await hmac(await hmac(new TextEncoder().encode('WebAppData'), token), text);
  if (!hash || [...sum].map(b => b.toString(16).padStart(2, '0')).join('') !== hash || now / 1000 - Number(p.get('auth_date')) > 2 * 86400) return null;
  try { const u = JSON.parse(p.get('user')); return Number.isSafeInteger(u.id) ? u : null; } catch (e) { return null; }
}
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const last = new Map();   // защита от частых нажатий
async function report(req, env) {
  const say = (ok, status = 200, more) => Response.json({ ok, ...more }, { status, headers: { 'access-control-allow-origin': '*' } });
  if (!env.OWNER || !env.SUBS) return say(false, 503);
  if (Number(req.headers.get('content-length')) > 9e6) return say(false, 413);
  let f; try { f = await req.formData(); } catch (e) { return say(false, 400); }
  const get = (k, n) => String(f.get(k) || '').trim().slice(0, n), u = await person(String(f.get('init') || ''), env.BOT_TOKEN), text = get('text', 700);
  if (!u) return say(false, 403);
  if (!text) return say(false, 400);
  if (Date.now() - (last.get(u.id) || 0) < 5000) return say(false, 429);
  last.set(u.id, Date.now());
  const n = await nextTicket(env), link = `${SITE}exam/?${new URLSearchParams({ c: get('c', 8), q: get('n', 12) })}`, place = `<a href="${safe(link)}">${safe(get('page', 180)) || 'Открыть'}</a>\n\n${safe(text)}`, photo = f.get('photo');
  const toOwner = { chat_id: env.OWNER.trim(), parse_mode: 'HTML', reply_markup: ticketButton(n, u.id, 'a', 0) }, html = `<b>Заявка #${n}</b>\n${place}\n\n${safe(fullName(u))}`;
  let r = { ok: false }, file = null;
  if (photo && typeof photo !== 'string') {
    const b = new FormData(); for (const [k, v] of Object.entries(toOwner)) b.append(k, typeof v === 'string' ? v : JSON.stringify(v)); b.append('caption', html); b.append('photo', photo, 'screen.png');
    r = await (await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendPhoto`, { method: 'POST', body: b })).json(); if (r.ok) file = r.result?.photo?.at(-1)?.file_id;
  }
  if (!r.ok) r = await call(env, 'sendMessage', { ...toOwner, text: html });
  if (!r.ok) { last.delete(u.id); return say(false, 502); }
  /* заявка уже у владельца: сбой хранилища или подтверждения не должен вызвать повторную отправку */
  try { await env.SUBS.put('n', String(n)); await env.SUBS.put('a:' + u.id, String(n)); } catch (e) { console.error(e.name); }
  await track(env, n, u.id, 'a', r);
  const mine = r.result?.message_id || 0, copy = { chat_id: u.id, parse_mode: 'HTML', reply_markup: ticketButton(n, u.id, 'u', mine) }, note = `<b>Заявка #${n} принята</b>\n${place}\n\nОтвет придёт в этот чат.`;
  let c = file ? await call(env, 'sendPhoto', { ...copy, photo: file, caption: note }) : { ok: false };
  if (!c.ok) c = await call(env, 'sendMessage', { ...copy, text: note });
  await track(env, n, u.id, 'u', c);
  if (c.ok && mine) await call(env, 'editMessageReplyMarkup', { chat_id: env.OWNER.trim(), message_id: mine, reply_markup: ticketButton(n, u.id, 'a', c.result?.message_id || 0) });
  return say(true, 200, { n, chat: !!c.ok });
}

/* Заявки. Всё нужное для переписки записано в кнопке под сообщением: tk:номер:отправитель:чья сторона (a владелец, u отправитель):номер парного сообщения в чате собеседника.
   В хранилище лежат только счётчик n, последняя заявка человека a:<чат> отметка о решённой заявке t:<номер>:<чат> и номера сообщений с кнопкой m:<номер>:<чат>:<сторона>:<сообщение>, чтобы убрать кнопки при закрытии. Тексты и снимки не хранятся.
   Хранилище может около минуты отдавать старое значение, поэтому свежее дублируется в памяти. */
let top = 0; const closed = new Set();
async function nextTicket(env) { return top = Math.max(top, Number(await env.SUBS.get('n')) || 0) + 1; }
const fullName = u => [u.first_name, u.last_name].filter(Boolean).join(' ').slice(0, 80) + (u.username ? ` @${u.username}` : '');
const ticketButton = (n, u, side, peer) => ({ inline_keyboard: [[{ text: `Заявка #${n} решена`, callback_data: `tk:${n}:${u}:${side}:${peer}` }]] });
const parse = (s, from, env) => { const [, n, u, side, peer] = /^tk:(\d+):(\d+):([au]):(\d+)$/.exec(s || '') || []; return n && (side === 'a' ? isOwner(from, env) : String(from) === u) ? { n, u, side, peer: Number(peer) } : null; };
const ticketOf = (m, from, env) => { for (const b of (m?.from?.is_bot && m.reply_markup?.inline_keyboard || []).flat()) { const t = parse(b.callback_data, from, env); if (t) return t; } return null; };
const isClosed = async (t, env) => closed.has(`t:${t.n}:${t.u}`) || await env.SUBS.get(`t:${t.n}:${t.u}`) !== null;
/* каждое сообщение отдельной записью: одновременные ответы не затирают друг друга. Через полгода запись удаляется сама */
const track = async (env, n, u, side, r) => { const id = r.ok && r.result?.message_id; if (id) try { await env.SUBS.put(`m:${n}:${u}:${side}:${id}`, '1', { expirationTtl: 180 * 86400 }); } catch (e) { console.error(e.name); } return r; };
const unbutton = (env, chat_id, message_id) => call(env, 'editMessageReplyMarkup', { chat_id, message_id, reply_markup: { inline_keyboard: [] } });
/* у решённой заявки кнопки уже нет, номер берётся из текста сообщения */
const numberOf = m => m?.from?.is_bot && /^(?:Заявка|Ответ на замечание|Передано по заявке) #(\d+)/.exec(m.text || m.caption || '')?.[1];
const other = (t, env) => t.side === 'a' ? { chat: t.u, side: 'u' } : { chat: env.OWNER.trim(), side: 'a' };
const quote = id => id ? { reply_parameters: { message_id: id, allow_sending_without_reply: true } } : {};

const tooLate = (m, n, student, env) => call(env, 'sendMessage', { chat_id: m.chat.id, ...quote(m.message_id), text: `Заявка #${n} уже решена, сообщение не передано.${student ? ' Если вопрос остался, отправьте новую заявку из приложения.' : ''}` });
async function relay(m, t, env) {
  const say = (text, k) => call(env, 'sendMessage', { chat_id: m.chat.id, ...quote(m.message_id), text, reply_markup: k });
  if (await isClosed(t, env)) return tooLate(m, t.n, t.side === 'u', env);
  const to = other(t, env), head = t.side === 'a' ? `<b>Ответ на замечание #${t.n}</b>` : `<b>Заявка #${t.n}: ответ</b>\n${safe(fullName(m.from))}`;
  const base = { chat_id: to.chat, parse_mode: 'HTML', ...quote(t.peer), reply_markup: ticketButton(t.n, t.u, to.side, m.message_id) }, copy = { ...base, from_chat_id: m.chat.id, message_id: m.message_id };
  let r;
  if (m.text) r = await call(env, 'sendMessage', { ...base, text: `${head}\n\n${safe(m.text.slice(0, 3900))}` });
  else if (m.photo || m.video || m.document || m.audio || m.voice || m.animation) r = await call(env, 'copyMessage', { ...copy, caption: `${head}\n\n${safe((m.caption || '').slice(0, 850))}` });
  else { r = await call(env, 'sendMessage', { ...base, text: head }); if (r.ok) r = await call(env, 'copyMessage', copy); }   // у стикера и видеокружка подписи нет
  if (!r.ok) return say(t.side === 'a' ? 'Ответ не доставлен: человек не открывал чат с ботом или заблокировал его.' : 'Передать не получилось. Попробуйте ещё раз позже.');
  await track(env, t.n, t.u, to.side, r);
  if (t.side === 'a') try { await env.SUBS.put('a:' + t.u, t.n); } catch (e) { console.error(e.name); }
  return track(env, t.n, t.u, t.side, await say(`Передано по заявке #${t.n}.`, ticketButton(t.n, t.u, t.side, r.result?.message_id || 0)));
}

/* любая сторона заканчивает общение, вторая получает сообщение об этом. Кнопки пропадают у обеих; если какая-то осталась, она исчезнет по нажатию */
async function finish(q, t, env) {
  const chat_id = q.message.chat.id, was = await isClosed(t, env), to = other(t, env), key = `t:${t.n}:${t.u}`;
  if (!was) { await env.SUBS.put(key, '1'); closed.add(key); }
  await unbutton(env, chat_id, q.message.message_id);
  if (was) return;
  await call(env, 'sendMessage', { chat_id, text: `Заявка #${t.n} решена. Переписка по ней закончена.` });
  await call(env, 'sendMessage', { chat_id: to.chat, ...quote(t.peer), text: `Заявка #${t.n} решена: ${t.side === 'a' ? 'её закрыл автор приложения. Если вопрос остался, отправьте новую заявку из приложения.' : 'её закрыл отправитель.'}` });
  const list = (await env.SUBS.list({ prefix: `m:${t.n}:${t.u}:` })).keys.map(k => k.name.split(':').slice(3)), left = new Set(list.map(x => x.join(':')));
  if (t.peer) left.add(`${to.side}:${t.peer}`); left.delete(`${t.side}:${q.message.message_id}`);
  /* новые важнее: на бесплатном тарифе один запуск делает не больше 50 запросов */
  for (const [side, id] of [...left].map(x => x.split(':')).sort((a, b) => b[1] - a[1]).slice(0, BATCH)) await unbutton(env, side === 'a' ? env.OWNER.trim() : t.u, Number(id));
}

async function onMessage(m, env) {
  if (m.chat.type !== 'private') return;
  const id = m.chat.id, cmd = (m.text || '').split(/[\s@]/)[0];
  if (cmd === '/settings' || cmd === '/stop') {
    if (!env.SUBS) return call(env, 'sendMessage', { chat_id: id, text: 'Рассылки сейчас нет, настраивать нечего.' });
    if (cmd === '/settings') return call(env, 'sendMessage', { chat_id: id, ...ask });
    await mark(env, id, '0');
    return call(env, 'sendMessage', { chat_id: id, ...settings(false) });
  }
  if (cmd === '/stats' && !env.OWNER) return call(env, 'sendMessage', { chat_id: id, text: `Номер этого чата: ${id}` });
  if (env.SUBS && env.OWNER && !cmd.startsWith('/')) {
    const t = ticketOf(m.reply_to_message, id, env); if (t) return relay(m, t, env);
    const old = numberOf(m.reply_to_message); if (old) return tooLate(m, old, !isOwner(id, env), env);
    /* отправитель часто пишет без «Ответить»: сообщение идёт в его последнюю заявку, пока она не решена */
    const n = !isOwner(id, env) && await env.SUBS.get('a:' + id), open = n && { n, u: String(id), side: 'u', peer: 0 };
    if (open && !await isClosed(open, env)) return relay(m, open, env);
  }
  if (isOwner(id, env)) {
    if (cmd === '/stats') return stats(id, env);
    /* ответ на сообщение бота не из заявки не должен превратиться в рассылку */
    if (m.reply_to_message?.from?.is_bot && !cmd.startsWith('/')) return call(env, 'sendMessage', { chat_id: id, text: 'Это сообщение не из заявки, ответ никому не передан.' });
    if (env.SUBS && !cmd.startsWith('/')) return offer(m, env);
  }
  if (cmd !== '/start') return call(env, 'sendMessage', { chat_id: id, text: 'Выберите экзамен, и откроется приложение. Вопросы и ошибки: @katsiubalex_DM', reply_markup: keyboard });
  const text = greeting(!!env.SUBS), rest = { chat_id: id, parse_mode: 'HTML', reply_markup: keyboard };
  const r = await call(env, 'sendPhoto', { ...rest, photo: SITE + 'bot/start.png', caption: text });
  if (!r.ok) await call(env, 'sendMessage', { ...rest, text });
  /* кто отключил новости, тому повторный «Старт» их не включает */
  if (env.SUBS && await env.SUBS.get(String(id)) === null) await mark(env, id, '1');
}

async function onButton(q, env) {
  await call(env, 'answerCallbackQuery', { callback_query_id: q.id });
  if (!env.SUBS || !q.message) return;
  if (/^send:(no|\d+:\d+:\d+)$/.test(q.data) && isOwner(q.from.id, env)) return broadcast(q, env);
  const t = env.OWNER && parse(q.data, q.from.id, env); if (t) return finish(q, t, env);
  if (!/^news:[01]$/.test(q.data)) return;
  const v = q.data.slice(5), id = q.message.chat.id;
  await mark(env, id, v);
  await call(env, 'editMessageText', { chat_id: id, message_id: q.message.message_id, ...settings(v === '1') });
}

/* готовый пост: в любом чате или канале набрать @seshat_exam_bot и пробел. Кнопка ведёт в чат, а не сразу в приложение */
export const post = {
  type: 'photo', id: 'post', photo_url: SITE + 'bot/post.jpg', thumbnail_url: SITE + 'bot/post.jpg', photo_width: 1280, photo_height: 720,
  title: 'Сешат: экзамен', description: 'Пост с кнопкой на бота',
  caption: `Приложение для подготовки к экзаменам и зачётам по водоснабжению и водоотведению.

Внутри 6 курсов и 295 вопросов. К каждому есть план ответа, схема и короткий урок с заданиями. Открывается прямо в Telegram.`,
  reply_markup: { inline_keyboard: [[{ text: 'Учиться', url: 'https://t.me/seshat_exam_bot' }]] }
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url), secret = await sign(env.BOT_TOKEN);
    /* повторный вызов безвреден: адрес всегда свой */
    if (req.method === 'GET' && url.pathname === '/setup') {
      const r = await call(env, 'setWebhook', { url: url.origin + '/hook', secret_token: secret, allowed_updates: ['message', 'callback_query', 'inline_query'] });
      /* команда /settings добавляет пункт «Настройки» в профиль бота */
      const commands = [{ command: 'start', description: 'Выбрать экзамен' }, { command: 'settings', description: 'Новости бота' }];
      const k = await call(env, 'setMyCommands', { commands });
      if (env.OWNER) await call(env, 'setMyCommands', { commands: [...commands, { command: 'stats', description: 'Сколько пользователей' }], scope: { type: 'chat', chat_id: env.OWNER.trim() } });
      return Response.json({ ok: r.ok && k.ok, webhook: r.description, commands: k.ok });
    }
    if (req.method === 'POST' && url.pathname === '/report') try { return await report(req, env); } catch (e) { console.error(e.name); return new Response('error', { status: 500 }); }
    if (req.method !== 'POST' || url.pathname !== '/hook') return new Response('Not found', { status: 404 });
    if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) return new Response('Forbidden', { status: 403 });
    /* ошибку не возвращаем: иначе Telegram будет повторять то же сообщение */
    try { const u = await req.json(); if (u.message) await onMessage(u.message, env); else if (u.callback_query) await onButton(u.callback_query, env);
      else if (u.inline_query) await call(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 60, results: [post] }); } catch (e) { console.error(e.name); }
    return new Response('ok');
  }
};
