/* Чат бота @seshat_exam_bot: приветствие с выбором экзамена и настройка новостей. Запуск: README.md рядом.
   Секрет BOT_TOKEN обязателен. Хранилище SUBS: номер чата → '1' (новости включены) или '0' (отключены).
   Секрет OWNER: номер чата владельца. Только ему доступны рассылка и /stats. */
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
    for (const k of p.keys) all.push({ id: k.name, on: (k.metadata?.v ?? await env.SUBS.get(k.name)) === '1' });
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
  if (isOwner(id, env)) {
    if (cmd === '/stats') return stats(id, env);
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
    if (req.method !== 'POST' || url.pathname !== '/hook') return new Response('Not found', { status: 404 });
    if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) return new Response('Forbidden', { status: 403 });
    /* ошибку не возвращаем: иначе Telegram будет повторять то же сообщение */
    try { const u = await req.json(); if (u.message) await onMessage(u.message, env); else if (u.callback_query) await onButton(u.callback_query, env);
      else if (u.inline_query) await call(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 60, results: [post] }); } catch (e) { console.error(e.name); }
    return new Response('ok');
  }
};
