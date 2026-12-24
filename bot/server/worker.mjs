/* Ответ бота @seshat_exam_bot на «Старт»: картинка, текст и кнопка приложения. Запуск: README.md рядом.
   Секрет BOT_TOKEN обязателен. Хранилище SUBS необязательно: без него бот ничего не записывает. */
const SITE = 'https://katsiubalex.github.io/Seshat/';
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const keyboard = { inline_keyboard: [[{ text: 'Учиться', web_app: { url: SITE + 'exam/' } }]] };

export const greeting = (name, subs) => `<b>Привет${name ? ', ' + esc(name) : ''}!</b>

Сешат поможет подготовиться к экзаменам по водоснабжению и водоотведению.

<blockquote>6 курсов, 295 вопросов
План ответа и схема к каждому
Короткие уроки с заданиями
Билеты и тест</blockquote>${subs ? '\n\nСюда будут приходить новости бота. Отключить: /stop' : ''}`;

/* подпись запросов Telegram выводится из токена, чтобы не заводить второй секрет */
export async function sign(token) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('webhook:' + token));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function call(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

async function onMessage(m, env) {
  if (m.chat.type !== 'private') return;
  const id = m.chat.id, cmd = (m.text || '').split(/[\s@]/)[0];
  if (cmd === '/stop') {
    if (env.SUBS) await env.SUBS.delete(String(id));
    return call(env, 'sendMessage', { chat_id: id, text: env.SUBS ? 'Новости отключены. Включить снова: /start' : 'Рассылки сейчас нет, отключать нечего.' });
  }
  if (cmd !== '/start') return call(env, 'sendMessage', { chat_id: id, text: 'Приложение открывается кнопкой ниже. Вопросы и ошибки: @katsiubalex_DM', reply_markup: keyboard });
  const text = greeting(m.from?.first_name, !!env.SUBS), rest = { chat_id: id, parse_mode: 'HTML', reply_markup: keyboard };
  const r = await call(env, 'sendPhoto', { ...rest, photo: SITE + 'bot/start.png', caption: text });
  if (!r.ok) await call(env, 'sendMessage', { ...rest, text });
  if (env.SUBS) await env.SUBS.put(String(id), '1');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), secret = await sign(env.BOT_TOKEN);
    /* повторный вызов безвреден: адрес всегда свой */
    if (req.method === 'GET' && url.pathname === '/setup') {
      const r = await call(env, 'setWebhook', { url: url.origin + '/hook', secret_token: secret, allowed_updates: ['message'] });
      return Response.json({ ok: r.ok, description: r.description });
    }
    if (req.method !== 'POST' || url.pathname !== '/hook') return new Response('Not found', { status: 404 });
    if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) return new Response('Forbidden', { status: 403 });
    /* ошибку не возвращаем: иначе Telegram будет повторять то же сообщение */
    try { const u = await req.json(); if (u.message) await onMessage(u.message, env); } catch (e) { console.error(e.name); }
    return new Response('ok');
  }
};
