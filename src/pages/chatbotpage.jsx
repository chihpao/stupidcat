import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { ApiService } from '../services/api';
import { album } from '../album';

import { Link } from 'react-router-dom';
import '../styles/chat.css';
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

function Icon({ path }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

Icon.propTypes = { path: PropTypes.string.isRequired };

function Avatar() {
  return <svg className="bao" viewBox="0 0 100 86" aria-hidden="true" fill="none" stroke="#241d30" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
    <path fill="#bf9aff" d="M12 39 14 7Q15 3 19 6L39 21Q52 17 63 21L83 6Q87 3 87 10L89 39C110 90 -10 90 12 39Z"/>
    <path stroke="none" fill="#fff5dd" d="M22 63Q26 45 50 49Q76 45 79 63Q52 81 22 63"/>
    <path d="M25 39l14 3m22 0 14-3M31 41v4m38-4v4M46 51h8l-4 3zM41 57q5 4 9-3 5 8 12 1M3 49l15 2M4 60l14-3m64-6 15-2M82 57l14 3" />
    <path stroke="#ff7864" d="M23 51h7m40 0h7"/>
  </svg>;
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState([welcome]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef(null);
  const request = useRef(null);
  const history = useRef([]);

  useEffect(() => () => request.current?.abort(), []);
  const input = useRef(null);
  const panel = useRef(null);
  const dialog = useRef(null);
  const pinned = useRef(true);
  const [away, setAway] = useState(false);
  const [tools, setTools] = useState(false);
  function bottom() {
    pinned.current = true;
    setAway(false);
    log.current.scrollTop = log.current.scrollHeight;
  }
  useEffect(() => {
    const viewport = window.visualViewport;
    function fit() {
      panel.current.style.height = (viewport?.height || window.innerHeight) + 'px';
      panel.current.style.top = (viewport?.offsetTop || 0) + 'px';
      if (pinned.current) bottom();
    }
    fit();
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    window.addEventListener('resize', fit);
    return () => {
      viewport?.removeEventListener('resize', fit);
      viewport?.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
    };
  }, []);
  useEffect(() => {
    input.current.style.height = 'auto';
    input.current.style.height = input.current.scrollHeight + 'px';
    if (pinned.current) bottom();
  }, [messages, busy, draft, tools]);

  function clear() {
    dialog.current.close();
    request.current?.abort();
    request.current = null;
    history.current = [];
    setTools(false);
    bottom();
    setMessages([welcome]);
    setDraft('');
    setBusy(false);
    try { localStorage.removeItem('chatMessages'); localStorage.removeItem('stupidcat:chatMessages:v1'); } catch { /* 舊版紀錄不可用 */ }
  }

  async function send(message) {
    if (request.current || !message) return;
    setTools(false);
    pinned.current = true;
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

  const fresh = messages.length === 1;
  return (
    <section className="chatroom" ref={panel}>
      <header><div className="chat-width">
        <Link to="/" aria-label="回到首頁"><Icon path="M20 12H4m7-7-7 7 7 7" /></Link>
        <Avatar /><h1>小保<span>AI</span></h1>
        <button aria-label="對話設定" onClick={() => dialog.current.showModal()}><Icon path="M5 12h.1M12 12h.1M19 12h.1" /></button>
      </div></header>
      <div className="thread">
        <div className="stream" role="log" aria-label="聊天紀錄" tabIndex={0} ref={log}
          onScroll={({currentTarget: el}) => {
            pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
            setAway(!pinned.current);
          }}>
          <div className={'chat-width exchanges' + (fresh ? ' fresh' : '')}>
            {messages.map(({ user, text, image }, i) => (
              <div key={i} data-from={user ? 'user' : 'bot'}>
                {!user && <Avatar />}
                <p><span className="sr-only">{user ? '你' : '小保'}：</span>
                  {fresh ? <><strong>{profile.intro}</strong>{profile.welcome}</> : Object.hasOwn(commands, text.toLowerCase()) ? commands[text.toLowerCase()] : text}
                  {image && <img src={image} alt={text} referrerPolicy="no-referrer" onLoad={() => pinned.current && bottom()} />}
                </p>
              </div>
            ))}
            {busy && <div data-from="bot"><Avatar /><p role="status">回覆中…</p></div>}
          </div>
        </div>
        {away && <button className="down" aria-label="跳到最新訊息" onClick={bottom}><Icon path="M12 4v16m-7-7 7 7 7-7"/></button>}
      </div>
      <div className="dock chat-width">
        {(tools || fresh) && <div className="shortcuts">
          {Object.entries(commands).slice(0,3).map(([command,title],i) =>
            <button key={command} disabled={busy} onClick={() => send(command)}>
              <Icon path={['M3 11V4l6 4h6l6-4v10C21 24 3 24 3 14zM8 13v1m8-1v1','M6 18c0-3 4-7 6-7s6 4 6 7-4 2-6 2-6 1-6-2ZM4 10v1m5-6v1m6-1v1m5 4v1','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 6 8 0M8 9h.1m7 0h2'][i]}/>{title}
            </button>)}
        </div>}
        <form onSubmit={e => {
          e.preventDefault();
          if (!busy && draft.trim()) { send(draft.trim()); setDraft(''); input.current.focus(); }
        }}>
          <button type="button" aria-label={fresh ? '指令說明' : '快捷指令'} aria-expanded={fresh ? undefined : tools}
            onClick={() => fresh ? dialog.current.showModal() : setTools(!tools)}>
            <Icon path={fresh ? 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5M12 7h.1' : tools ? 'M6 6l12 12M6 18 18 6' : 'M12 4v16M4 12h16'} />
          </button>
          <textarea aria-label="輸入訊息" placeholder="傳訊息給小保…" rows="1" maxLength={1500} ref={input}
            value={draft} onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && !matchMedia('(pointer: coarse)').matches) {
                e.preventDefault(); e.currentTarget.form.requestSubmit();
              }
            }} />
          <button aria-label="送出" disabled={busy || !draft.trim()} onPointerDown={e => e.preventDefault()}><Icon path="M12 20V4m-7 7 7-7 7 7"/></button>
        </form>
        {fresh && <small>AI 會收到最近 {profile.turns} 輪對話，請勿輸入個資。</small>}
      </div>
      <dialog ref={dialog} aria-label="對話設定">
        <h2>對話設定</h2>
        <p>最近 {profile.turns} 輪對話會隨提問送給 AI。重新整理、離開或清除後，小保就不記得了。</p>
        <p>/cat 看 TaTa&emsp;/dog 看狗狗<br/>/joke 聽冷笑話&emsp;/help 指令說明</p>
        <form method="dialog">
          <button>關閉</button>
          <button type="button" disabled={fresh && !draft} onClick={clear}>清除紀錄</button>
        </form>
      </dialog>
    </section>
  );
}
