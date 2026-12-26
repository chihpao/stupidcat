import { useEffect, useRef, useState } from 'react';
import { ApiService } from '../services/api';
import { album } from '../album';

const welcome = { text: '嗨，我是小保的 AI 助手。想聊什麼？也可以輸入 /help 看指令。' };
const commands = {
  '/cat': '看 TaTa',
  '/dog': '看狗狗',
  '/joke': '聽笑話',
  '/help': '指令說明',
};

async function reply(message, signal) {
  const command = message.toLowerCase();
  if (command === '/help') return { text: '/cat 看 TaTa、/dog 看狗狗、/joke 聽笑話。直接輸入文字即可和 AI 聊天。' };
  if (command === '/cat') {
    const photo = album[Math.floor(Math.random() * album.length)];
    return { text: photo.alt, image: photo.src(680) };
  }
  const action = { '/dog': 'dogs', '/joke': 'joke' }[command] || 'chatbot';
  const response = await fetch(ApiService.getApiUrl('/api/' + action), {
    signal,
    ...(action === 'chatbot' ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    } : {}),
  });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (action === 'dogs' && data.message?.[0]?.startsWith('https://')) return { text: '今天的狗狗', image: data.message[0] };
  if (action === 'joke' && data.setup && data.punchline) return { text: data.setup + ' ' + data.punchline };
  if (typeof data.reply === 'string' && data.reply.trim()) return { text: data.reply };
  throw new Error();
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([welcome]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const request = useRef(null);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { log.current.scrollTop = log.current.scrollHeight; }, [messages, busy]);

  function clear() {
    request.current?.abort();
    request.current = null;
    setMessages([welcome]);
    setDraft('');
    setBusy(false);
    try { localStorage.removeItem('chatMessages'); localStorage.removeItem('stupidcat:chatMessages:v1'); } catch { /* 舊版紀錄不可用 */ }
  }

  async function send(message) {
    if (request.current || !message) return;
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 20000);
    setBusy(true);
    setMessages(prev => [...prev, { text: message, user: true }]);
    try {
      const result = await reply(message, controller.signal);
      if (request.current === controller) setMessages(prev => [...prev, result]);
    } catch {
      if (request.current === controller) setMessages(prev => [...prev, {
        text: '服務暫時無法回應。稍後再試，或輸入 /cat 看看 TaTa。',
      }]);
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <section className="cat-chat">
      <h1>小保聊天</h1>
      <p>文字會送到 AI 服務，請勿輸入個資。離開此頁後不保留對話。</p>
      <div className="cat-messages" role="log" aria-label="聊天紀錄" tabIndex={0} ref={log}>
        {messages.map(({ user, text, image }, i) => (
          <p key={i} data-from={user ? 'user' : 'bot'}>
            <span className="sr-only">{user ? '你' : '小保'}：</span>{text}
            {image && <img src={image} alt={text} referrerPolicy="no-referrer"
              onLoad={() => { log.current.scrollTop = log.current.scrollHeight; }} />}
          </p>
        ))}
        {busy && <p data-from="bot">回覆中…</p>}
      </div>
      <div className="cat-controls">
        {Object.entries(commands).map(([command, title]) => (
          <button key={command} disabled={busy} onClick={() => send(command)}>{title}</button>
        ))}
        <button onClick={clear}>清除紀錄</button>
      </div>
      <form onSubmit={e => {
        e.preventDefault();
        if (!busy && draft.trim()) { send(draft.trim()); setDraft(''); }
      }}>
        <input aria-label="輸入訊息" placeholder="輸入訊息…" autoComplete="off" maxLength={1500}
          value={draft} onChange={e => setDraft(e.target.value)} />
        <button disabled={busy || !draft.trim()}>送出</button>
      </form>
    </section>
  );
}
