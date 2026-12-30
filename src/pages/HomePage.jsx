import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import { album, number } from '../album';
import tataDoodle from '../styles/tata-doodle.svg';

const history = [
  ['從紙箱出生', 3, 270, 360, 1080, 1440, 'center center'],
  ['開始在筆電旁睡覺', 6, 360, 270, 1440, 1080, '2% center'],
  ['電腦椅也被占據了', 2, 360, 264, 1108, 815, 'center 35%'],
  ['隨時準備偷襲媽咪', 1, 270, 360, 1080, 1440, 'center 55%'],
  ['回眸一看百媚生', 5, 270, 360, 1080, 1440, 'center 70%'],
].map(([event, id, tw, th, fw, fh, focus], i) => ({
  year: 2021 + i,
  event,
  tw,
  th,
  fw,
  fh,
  focus,
  src: import.meta.env.BASE_URL + 'album/year' + id + '-1440.webp',
  thumbnail: import.meta.env.BASE_URL + 'album/year' + id + '-360.webp',
}));

function Chevron({ direction }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'prev' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  );
}

Chevron.propTypes = {
  direction: PropTypes.oneOf(['prev', 'next']).isRequired,
};

export default function HomePage() {
  const [lightbox, setLightbox] = useState(null);
  const start = useRef(null);
  const dialog = useRef(null);

  const heroPhoto = album[0];
  const spreadPhotos = album.slice(1);

  const isDiary = lightbox?.mode === 'diary';
  const activeAlbum = lightbox && !isDiary ? album[lightbox.index] : null;
  const activeDiary = isDiary ? history[lightbox.index] : null;

  function openLightbox(mode, index) {
    setLightbox({ mode, index });
    if (dialog.current && !dialog.current.open) {
      dialog.current.showModal();
    }
  }

  function step(delta) {
    if (!lightbox) return;
    const total = lightbox.mode === 'diary' ? history.length : album.length;
    setLightbox({
      mode: lightbox.mode,
      index: (lightbox.index + total + delta) % total,
    });
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  const swipe = {
    onTouchStart(e) {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchEnd(e) {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.clientX;
      const dy = e.changedTouches[0].clientY - start.current.clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) step(dx > 0 ? -1 : 1);
      start.current = null;
    },
    onTouchCancel() {
      start.current = null;
    },
  };

  return (
    <div className="cat-home">
      <section className="zine-hero" aria-labelledby="cat-title">
        <div className="zine-hero-copy">
          <h1 id="cat-title" translate="no">Stupid Cat</h1>
          <p className="zine-lead">
            我是 TaTa，這張椅子歸我。<br />
            在沙發、床單與筆電之間，<br />
            慢慢過每一天。
          </p>
          <div className="zine-colophon">
            <img className="zine-mark" src={tataDoodle} width="54" height="43" alt="" aria-hidden="true" />
            <span>TaTa 的居家攝影誌</span>
          </div>
        </div>
        <figure className="zine-plate zine-plate-hero">
          <button
            type="button"
            className="zine-frame"
            onClick={() => openLightbox('album', 0)}
            aria-label={'放大照片，' + heroPhoto.alt}
          >
            <img
              ref={img => { if (img) img.fetchPriority = 'high'; }}
              src={heroPhoto.src(1440)}
              srcSet={heroPhoto.src(680) + ' 680w, ' + heroPhoto.src(1440) + ' 1440w'}
              sizes="(max-width: 760px) 92vw, 56vw"
              width={heroPhoto.w}
              height={heroPhoto.h}
              alt={heroPhoto.alt}
            />
          </button>
          <figcaption><span className="plate-no">{number(1)}</span>{heroPhoto.caption}</figcaption>
        </figure>
      </section>

      <section className="zine-gallery" aria-label="TaTa 生活攝影畫報">
        {spreadPhotos.map((item, offset) => {
          const index = offset + 1;
          const annotated = index === 5 || index === 9;
          return (
            <figure key={item.alt} className={'zine-plate zine-plate-' + index + (annotated ? ' is-annotated' : '')}>
              <button
                type="button"
                className="zine-frame"
                onClick={() => openLightbox('album', index)}
                aria-label={'放大照片，' + item.alt}
              >
                <img
                  src={item.src(680)}
                  srcSet={item.src(680) + ' 680w, ' + item.src(1440) + ' 1440w'}
                  sizes="(max-width: 760px) 92vw, (max-width: 1100px) 52vw, 56vw"
                  width={item.w}
                  height={item.h}
                  alt={item.alt}
                  loading="lazy"
                />
              </button>
              <figcaption><span className="plate-no">{number(index + 1)}</span>{item.caption}</figcaption>
            </figure>
          );
        })}
      </section>

      <section id="tata" className="zine-diary" aria-labelledby="years-title">
        <div className="zine-diary-head">
          <h2 id="years-title">TaTa 成長日記</h2>
          <p className="zine-diary-span">2021 — 2025</p>
        </div>
        <div className="zine-diary-grid">
          {history.map(({ year, thumbnail, event, tw, th, focus }, i) => (
            <button
              type="button"
              key={year}
              className="diary-item"
              onClick={() => openLightbox('diary', i)}
              aria-label={'放大 ' + year + ' 年照片，' + event}
            >
              <span className="diary-frame">
                <img src={thumbnail} width={tw} height={th} style={{ objectPosition: focus }} alt="" loading="lazy" />
              </span>
              <strong>{year}</strong>
              <span className="diary-event">{event}</span>
            </button>
          ))}
        </div>
      </section>

      <dialog
        ref={dialog}
        className="zine-lightbox"
        aria-label="放大相簿"
        onKeyDown={onKeyDown}
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}
        onClose={() => setLightbox(null)}
      >
        {lightbox && (
          <div className="lightbox-stage">
            <img
              {...swipe}
              src={activeDiary ? activeDiary.src : activeAlbum.src(1440)}
              width={activeDiary ? activeDiary.fw : activeAlbum.w}
              height={activeDiary ? activeDiary.fh : activeAlbum.h}
              alt={activeDiary ? activeDiary.year + ' 年，' + activeDiary.event : activeAlbum.alt}
            />
            <div className="lightbox-bar">
              <div className="lightbox-meta" aria-live="polite" aria-atomic="true">
                <span className="lightbox-count">
                  {activeDiary ? activeDiary.year : number(lightbox.index + 1) + ' / ' + album.length}
                </span>
                <span className="lightbox-caption">
                  {activeDiary ? activeDiary.event : activeAlbum.caption}
                </span>
              </div>
              <div className="lightbox-controls">
                <button type="button" className="lightbox-icon" aria-label="上一張" onClick={() => step(-1)}>
                  <Chevron direction="prev" />
                </button>
                <button type="button" className="lightbox-icon" aria-label="下一張" onClick={() => step(1)}>
                  <Chevron direction="next" />
                </button>
                <button type="button" className="lightbox-close" onClick={() => dialog.current.close()}>
                  關閉
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
