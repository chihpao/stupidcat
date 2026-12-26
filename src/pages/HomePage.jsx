import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { album, number } from '../album';

const history = [
  ['從紙箱出生', 3],
  ['開始在筆電旁睡覺', 6],
  ['電腦椅也被占據了', 2],
  ['隨時準備偷襲媽咪', 1],
  ['回眸一看百媚生', 5],
].map(([event, id], i) => ({
  year: 2021 + i, event,
  src: import.meta.env.BASE_URL + 'album/year' + id + '-1440.webp',
  thumbnail: import.meta.env.BASE_URL + 'album/year' + id + '-360.webp',
}));

const fortunes = [
  '沙發大吉。今天，先坐下來再說。',
  '團成一球。今天適合把行程縮小一點。',
  '抬頭有喜。看看窗外，雲也在摸魚。',
  '翻身大吉。換個角度，困難就變成枕頭。',
  '伸個懶腰，把昨天的麻煩甩掉。',
  '今日宜攤平。床單會接住你。',
  '抱抱運旺。找個喜歡的人撒嬌吧。',
  '工作運滿格。記得先把鍵盤讓給貓。',
  '門後有驚喜。出門前，記得帶鑰匙。',
  '寶座已就緒。先搶到椅子的就是老大。',
];

export default function HomePage() {
  const [index, setIndex] = useState(0);
  const [yearIndex, setYearIndex] = useState(null);
  const [fortune, setFortune] = useState(null);
  const start = useRef(null);
  const dialog = useRef(null);
  const photo = album[index];
  const event = history[yearIndex];

  const [favorites, setFavorites] = useState(() => {
    try {
      const list = JSON.parse(localStorage.getItem('tata:photos') || '[]');
      if (Array.isArray(list)) return album.map((_, i) => i).filter(i => list.includes(i));
    } catch { /* Browsing still works without storage. */ }
    return [];
  });
  const [savedOnly, setSavedOnly] = useState(false);
  const [playing, setPlaying] = useState(false);
  const saved = favorites.includes(index);
  const order = savedOnly ? favorites : album.map((_, i) => i);
  const position = order.indexOf(index);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setIndex(order[(position + 1) % order.length]), 3800);
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', pause);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [playing, position, order]);

  function save() {
    setPlaying(false);
    const next = saved ? favorites.filter(n => n !== index) : [...favorites, index].sort((a,b) => a-b);
    setFavorites(next);
    if (savedOnly && next.length) setIndex(next[position % next.length]);
    if (!next.length) setSavedOnly(false);
    try { localStorage.setItem('tata:photos', JSON.stringify(next)); } catch { /* Session only. */ }
  }

  function draw() {
    setPlaying(false);
    setSavedOnly(false);
    const next = (index + 1 + Math.floor(Math.random() * (album.length - 1))) % album.length;
    setFortune(next);
    setIndex(next);
  }

  function show(year = null) {
    setPlaying(false);
    setYearIndex(year);
    dialog.current.showModal();
  }

  function step(delta) {
    setPlaying(false);
    if (event) setYearIndex((yearIndex + history.length + delta) % history.length);
    else setIndex(order[(position + order.length + delta) % order.length]);
  }

  const controls = (
    <>
      <button aria-label="上一張" onClick={() => step(-1)}>←</button>
      <span aria-live="polite" aria-atomic="true">
        {event ? event.year + ' · ' + event.event : number(position + 1) + ' / ' + order.length}
      </span>
      <button aria-label="下一張" onClick={() => step(1)}>→</button>
    </>
  );

  function onKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  const swipe = {
    onTouchStart(e) { start.current = e.touches.length === 1 ? e.touches[0] : null; },
    onTouchEnd(e) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.clientX;
      const dy = e.changedTouches[0].clientY - start.current.clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) step(dx > 0 ? -1 : 1);
      start.current = null;
    },
    onTouchCancel() { start.current = null; },
  };

  return (
    <div className="cat-home">
      <section className="cat-hero" aria-labelledby="cat-title">
        <div className="cat-intro">
          <p className="cat-kicker">TaTa’s playground · Since 2021</p>
          <h1 id="cat-title">Stupid <br />Cat</h1>
          <p className="cat-deck">我是 TaTa，這張椅子歸我。<br />抽一張貓籤，看看今天適合做什麼。</p>
          <div className="cat-actions">
            <button onClick={draw}>{fortune === null ? '抽一張貓籤' : '再抽一張'}</button>
            <Link to="/aiagent">找小保聊天 ↗</Link>
          </div>
          <p role="status" className="cat-fortune">{fortunes[fortune]}</p>
        </div>
        <div className="cat-album" role="group" aria-label="TaTa 相簿" onKeyDown={onKeyDown}>
          <button className="cat-photo" onClick={() => show()} aria-label={'放大照片，' + photo.alt} {...swipe}>
            <img src={photo.src(680)} srcSet={photo.src(680) + ' 680w, ' + photo.src(1440) + ' 1440w'}
              sizes="(max-width: 760px) 92vw, 48vw" alt={photo.alt} />
          </button>
          <div className="cat-toolbar">{controls}</div>
          <div className="album-options">
            <button aria-pressed={saved} onClick={save}>{saved ? '♥ 已收藏' : '♡ 收藏'}</button>
            <button aria-pressed={savedOnly} disabled={!favorites.length} onClick={()=>{
              setPlaying(false);
              if (!savedOnly && !saved) setIndex(favorites[0]);
              setSavedOnly(!savedOnly);
            }}>{savedOnly ? '全部照片' : '最愛 (' + favorites.length + ')'}</button>
            <button aria-pressed={playing} disabled={order.length<2} onClick={()=>setPlaying(!playing)}>{playing?'Ⅱ 暫停':'▶ 輪播'}</button>
          </div>
          <div className="cat-strip">
            {album.map((item, i) => order.includes(i) && (
              <button key={item.alt} aria-label={'第 ' + (i + 1) + ' 張，' + item.alt}
                aria-pressed={index === i} onClick={() => { setPlaying(false); setIndex(i); }}>
                <img alt="" src={item.src(112)} width="112" height="112" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <section id="tata" className="cat-years" aria-labelledby="years-title">
        <h2 id="years-title">TaTa 成長日記</h2>
        <div className="cat-events">
          {history.map(({year, thumbnail, event}, i) => (
            <button key={year} onClick={() => show(i)}>
              <img src={thumbnail} alt="" loading="lazy" />
              <strong>{year}</strong><span>{event}</span>
            </button>
          ))}
        </div>
      </section>
      <nav id="author" className="cat-links" aria-label="小保的其他網站">
        <a href="https://chihpao.notion.site/120daaa899518090a0e8ffef49017ccc">一個大坑 ↗</a>
        <a href="https://www.instagram.com/bobbie__moel">我的生活 ↗</a>
        <a href="https://github.com/chihpao?tab=repositories">我的專案 ↗</a>
      </nav>
      <dialog ref={dialog} className="cat-dialog" aria-label="放大相簿" onKeyDown={onKeyDown}
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}
        onClose={() => setYearIndex(null)}>
        <img {...swipe} src={event?.src || photo.src(1440)} alt={event?.event || photo.alt} loading="lazy" />
        <div className="cat-toolbar">{controls}<button onClick={() => dialog.current.close()}>關閉</button></div>
      </dialog>
    </div>
  );
}
