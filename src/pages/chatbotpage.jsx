import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiService } from '../services/api';
import { album } from '../album';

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
  if (command === '/help') return { text: '/cat 看 TaTa、/dog 看狗狗、/joke 聽冷笑話。\n直接輸入文字就能找小保聊天。' };
  if (command === '/cat') {
    const photo = album[Math.floor(Math.random() * album.length)];
    return { text: photo.alt, image: photo.src(680), w: photo.w, h: photo.h };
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

function Icon({ path, weight = 1.65 }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

Icon.propTypes = { path: PropTypes.string.isRequired, weight: PropTypes.number };

function Avatar() {
  return (
    <svg className="bao" viewBox="0 0 120 96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
      <path d="M25 60c-3-12 0-24 4-32l1-14c0-3 3-4 6-2l13 11c7-2 15-2 22 0l13-11c3-2 6-1 6 2l1 14c4 8 7 20 4 32-5 19-20 26-35 26S30 79 25 60Z" />
      <path d="M40 48c3 2 7 2 10 0M70 48c3 2 7 2 10 0" />
      <path d="M57 57h6l-3 3.5Z" />
      <path d="M53 64c2.5 3 5.5 3 7-1 1.5 4 4.5 4 7 1" />
      <path d="M26 57l-14-3M26 63l-15 2M94 57l14-3M94 63l15 2" />
    </svg>
  );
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [senderFilter, setSenderFilter] = useState('all');
  const [resultIndex, setResultIndex] = useState(0);
  const searchInput = useRef(null);
  const searchToggle = useRef(null);
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase();
  const needle = normalize(query.trim());
  const matches = needle ? messages.flatMap((m, i) =>
    (senderFilter === 'all' || senderFilter === (m.user ? 'user' : 'bot')) &&
    normalize(commands[m.text.toLowerCase()] || m.text).includes(needle) ? [i] : []) : [];
  const activeMatch = matches.length ? matches[Math.min(resultIndex, matches.length - 1)] : -1;

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen && activeMatch >= 0) {
      pinned.current = false;
      log.current.querySelector('[data-message-index="' + activeMatch + '"]')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [activeMatch, searchOpen]);

  function closeSearch() {
    setSearchOpen(false);
    setQuery('');
    setSenderFilter('all');
    setResultIndex(0);
    searchToggle.current?.focus();
  }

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
    setQuery('');
    setSenderFilter('all');
    setResultIndex(0);
    setSearchOpen(false);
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
        text: '服務暫時無法回應。你可以重新編輯剛才的訊息，或輸入 /cat 看看 TaTa。',
        failedQuestion: message,
      }]);
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function stopReply() {
    const controller = request.current;
    if (!controller) return;
    request.current = null;
    controller.abort();
    setBusy(false);
    const question = messages.at(-1)?.user ? messages.at(-1).text : '';
    setMessages(prev => [...prev, { text: '已停止等待回覆。可以重新編輯剛才的訊息。', failedQuestion: question }]);
    input.current.focus();
  }

  const fresh = messages.length === 1;
  return (
    <section className="chatroom" ref={panel}>
      <header>
        <div className="chat-width">
          <Link to="/" aria-label="回到首頁">
            <Icon path="M15 6l-6 6 6 6" />
          </Link>
          <div className="chat-identity">
            <Avatar />
            <h1>小保</h1>
          </div>
          <button
            type="button"
            ref={searchToggle}
            aria-label="搜尋聊天紀錄"
            aria-expanded={searchOpen}
            onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}
          >
            <Icon path="M20 20l-4.5-4.5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </button>
          <button type="button" aria-label="對話設定" onClick={() => dialog.current.showModal()}>
            <Icon path="M6 12h.01M12 12h.01M18 12h.01" weight={2.75} />
          </button>
        </div>
      </header>

      <div className="thread">
        {searchOpen && (
          <section className="chat-search" aria-label="搜尋目前聊天">
            <div className="chat-width chat-search-controls">
              <input
                ref={searchInput}
                name="chat-search"
                autoComplete="off"
                aria-label="聊天關鍵字"
                type="search"
                placeholder="搜尋此輪聊天…"
                value={query}
                onChange={e => { setQuery(e.target.value); setResultIndex(0); }}
                onKeyDown={e => {
                  if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229 && matches.length) {
                    e.preventDefault();
                    setResultIndex((resultIndex + (e.shiftKey ? matches.length - 1 : 1)) % matches.length);
                  }
                }}
              />
              <span className="chat-search-count" role="status">
                {needle ? (matches.length ? (Math.min(resultIndex, matches.length - 1) + 1) + ' / ' + matches.length : '找不到訊息') : '輸入關鍵字'}
              </span>
              <button
                type="button"
                aria-label="上一則結果"
                disabled={matches.length < 2}
                onClick={() => setResultIndex((resultIndex + matches.length - 1) % matches.length)}
              >
                <Icon path="M6 14l6-6 6 6" />
              </button>
              <button
                type="button"
                aria-label="下一則結果"
                disabled={matches.length < 2}
                onClick={() => setResultIndex((resultIndex + 1) % matches.length)}
              >
                <Icon path="M6 10l6 6 6-6" />
              </button>
            </div>
            <div className="chat-width chat-search-filters" role="group" aria-label="搜尋發言者">
              {[['all', '全部'], ['user', '我的問題'], ['bot', '小保回覆']].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={senderFilter === value}
                  onClick={() => { setSenderFilter(value); setResultIndex(0); }}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}

        <div
          className="stream"
          role="log"
          aria-label="聊天紀錄"
          tabIndex={0}
          ref={log}
          onScroll={({ currentTarget: el }) => {
            pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
            setAway(!pinned.current);
          }}
        >
          <div className={'chat-width exchanges' + (fresh ? ' fresh' : '')}>
            {messages.map(({ user, text, image, failedQuestion, w, h }, i) => {
              const isCommand = Object.hasOwn(commands, text.toLowerCase());
              return (
                <div
                  key={i}
                  data-message-index={i}
                  data-search-match={activeMatch === i ? 'active' : undefined}
                  data-from={user ? 'user' : 'bot'}
                >
                  {!user && <Avatar />}
                  <div className="msg-body">
                    <p>
                      <span className="sr-only">{user ? '你' : '小保'}：</span>
                      {fresh && i === 0 ? (
                        <>
                          <strong>{profile.intro}</strong>
                          {profile.welcome}
                        </>
                      ) : isCommand ? commands[text.toLowerCase()] : text}
                      {failedQuestion && i === messages.length - 1 && (
                        <button
                          type="button"
                          className="recover-message"
                          disabled={busy || Boolean(draft.trim())}
                          onClick={() => { setDraft(failedQuestion); input.current.focus(); }}
                        >
                          重新編輯訊息
                        </button>
                      )}
                      {image && (
                        <img
                          src={image}
                          width={w}
                          height={h}
                          alt={text}
                          referrerPolicy="no-referrer"
                          onLoad={() => pinned.current && bottom()}
                        />
                      )}
                    </p>
                    {user && !isCommand && (
                      <button
                        type="button"
                        className="reuse-message"
                        disabled={Boolean(draft.trim())}
                        title={draft.trim() ? '先處理目前的草稿，再引用訊息' : '將此訊息帶入草稿，不會立即送出'}
                        onClick={() => { setDraft(text); input.current.focus(); }}
                      >
                        <Icon path="M9 10H4V5m0 5a8 8 0 1 1 2 8" />
                        再編輯
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            {busy && (
              <div data-from="bot">
                <Avatar />
                <div className="msg-body">
                  <p>
                    <span role="status">回覆中…</span>
                    <button type="button" className="recover-message stop-reply" onClick={stopReply}>
                      停止等待
                    </button>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {away && (
          <button type="button" className="down" aria-label="跳到最新訊息" onClick={bottom}>
            <Icon path="M12 5v14m-6-6 6 6 6-6" />
          </button>
        )}
      </div>

      <div className="dock chat-width">
        {(tools || fresh) && (
          <div className="shortcuts">
            {Object.entries(commands).slice(0, 3).map(([command, title]) => (
              <button type="button" key={command} disabled={busy} onClick={() => send(command)}>
                {title}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={e => {
            e.preventDefault();
            if (!busy && draft.trim()) { send(draft.trim()); setDraft(''); input.current.focus(); }
          }}
        >
          <button
            type="button"
            className="dock-tool"
            aria-label={fresh ? '指令說明' : '快捷指令'}
            aria-expanded={fresh ? undefined : tools}
            onClick={() => fresh ? dialog.current.showModal() : setTools(!tools)}
          >
            <Icon path={fresh ? 'M12 16v-4m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' : tools ? 'M6 6l12 12M6 18 18 6' : 'M12 5v14M5 12h14'} />
          </button>
          <textarea
            name="chat-message"
            autoComplete="off"
            aria-label="輸入訊息"
            placeholder="傳訊息給小保…"
            rows="1"
            maxLength={1500}
            ref={input}
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229 && !matchMedia('(pointer: coarse)').matches) {
                e.preventDefault();
                e.currentTarget.form.requestSubmit();
              }
            }}
          />
          <button
            type="submit"
            className="dock-send"
            aria-label="送出"
            disabled={busy || !draft.trim()}
            onPointerDown={e => e.preventDefault()}
          >
            <Icon path="M12 19V5m-6 6 6-6 6 6" />
          </button>
        </form>
        {draft.length > 0 && (
          <div className="composer-meter" aria-label="草稿字數">
            <span>草稿尚未送出</span>
            <span>{draft.length} / 1500</span>
          </div>
        )}
        {fresh && <small>小保會記住最近 {profile.turns} 輪對話，請勿輸入個資。</small>}
      </div>

      <dialog ref={dialog} aria-label="對話設定" onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}>
        <h2>對話設定</h2>
        <p>小保會記住最近 {profile.turns} 輪對話。重新整理、離開或清除後，小保就不記得了。</p>
        <p className="dialog-commands">/cat 看 TaTa&emsp;/dog 看狗狗<br />/joke 聽冷笑話</p>
        <form method="dialog">
          <button type="submit">關閉</button>
          <button type="button" className="btn-danger" disabled={fresh && !draft} onClick={clear}>清除紀錄</button>
        </form>
      </dialog>
    </section>
  );
}
