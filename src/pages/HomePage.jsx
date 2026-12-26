import { useRef, useState } from 'react';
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

  function draw() {
    const next = (index + 1 + Math.floor(Math.random() * (album.length - 1))) % album.length;
    setFortune(next);
    setIndex(next);
  }

  function show(year = null) {
    setYearIndex(year);
    dialog.current.showModal();
  }

  function step(delta) {
    if (event) setYearIndex((yearIndex + history.length + delta) % history.length);
    else setIndex((index + album.length + delta) % album.length);
  }

  const controls = (
    <>
      <button aria-label="上一張" onClick={() => step(-1)}>←</button>
      <span aria-live="polite" aria-atomic="true">
        {event ? event.year + ' · ' + event.event : number(index + 1) + ' / ' + album.length}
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
          <div className="cat-strip">
            {album.map((item, i) => (
              <button key={item.alt} aria-label={'第 ' + (i + 1) + ' 張，' + item.alt}
                aria-pressed={index === i} onClick={() => setIndex(i)}>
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
