import { useEffect, useRef, useState } from 'react';
import { ApiService } from '../services/api';
import { album } from '../album';

import profile from '../../backend-chatbot/persona.json';

const welcome = { text: profile.intro + ' ' + profile.welcome };
const commands = {
  '/cat': '看 TaTa',
  '/dog': '看狗狗',
  '/joke': '聽冷笑話',
  '/help': '指令說明',
};

async function reply(message, signal, history) {
  const command = message.toLowerCase();
  if (command === '/help') return { text: '/cat 看 TaTa、/dog 看狗狗、/joke 聽冷笑話。直接輸入文字即可和 AI 聊天。' };
  if (command === '/cat') {
    const photo = album[Math.floor(Math.random() * album.length)];
    return { text: photo.alt, image: photo.src(680) };
  }
  if (command === '/joke') return { text: profile.jokes[Math.floor(Math.random() * profile.jokes.length)] };
  const action = command === '/dog' ? 'dogs' : 'chatbot';
  const response = await fetch(ApiService.getApiUrl('/api/' + action), {
    signal,
    ...(action === 'chatbot' ? {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    } : {}),
  });
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (action === 'dogs' && data.message?.[0]?.startsWith('https://')) return { text: '今天的狗狗', image: data.message[0] };

  if (typeof data.reply === 'string' && data.reply.trim()) return { text: data.reply };
  throw new Error();
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([welcome]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const request = useRef(null);
  const history = useRef([]);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { log.current.scrollTop = log.current.scrollHeight; }, [messages, busy]);

  function clear() {
    request.current?.abort();
    request.current = null;
    history.current = [];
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
      const result = await reply(message, controller.signal, history.current);
      if (request.current === controller && (!Object.hasOwn(commands, message.toLowerCase()) || message.toLowerCase() === '/joke')) {
        history.current = [...history.current, { question: message, answer: result.text.slice(0, 1500) }].slice(-profile.turns);
      }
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
      <p>提問時會一起送出最近 {profile.turns} 輪對話給 AI。清除或離開本頁就會重置，請勿輸入個資。</p>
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
