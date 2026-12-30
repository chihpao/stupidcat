import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { album, shuffle } from '../album';
import { ApiService } from '../services/api';

const options = {
  memes: ['隨機迷因', '抽一張日常梗圖'],
  cats: ['隨機貓圖', '看看別人家的貓'],
  dogs: ['隨機狗圖', '這裡也歡迎狗派'],
};

async function fetchImages(category, url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error();
  const data = await response.json();
  const images = category === 'dogs' ? data.message : data.map(item => category === 'memes' ? item.src : item.url);
  const safe = images.filter(src => typeof src === 'string' && src.startsWith('https://'));
  if (!safe.length) throw new Error();
  return shuffle(safe);
}

async function load(category, signal) {
  const urls = {
    cats: ['https://api.thecatapi.com/v1/images/search?limit=10'],
    dogs: ['https://dog.ceo/api/breeds/image/random/10'],
    memes: ['https://memes.tw/wtf/api', ApiService.getApiUrl('/api/memes')],
  };
  let lastError;
  for (const url of urls[category]) {
    try {
      return await fetchImages(category, url, signal);
    } catch (error) {
      if (signal?.aborted) throw error;
      lastError = error;
    }
  }
  throw lastError || new Error();
}

export default function FunComponent() {
  const { category } = useParams();
  const current = Object.hasOwn(options, category) ? options[category] : null;
  const [photos, setPhotos] = useState([]);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState([]);
  const loading = !photos.length && !error;
  const memes = category === 'memes';
  const cover = album[2];

  useEffect(() => {
    if (!current) return;
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 6500);
    let active = true;
    load(category, controller.signal)
      .then(data => { if (active) setPhotos(data); })
      .catch(() => {
        if (!active) return;
        setError(true);
        if (category === 'cats') setPhotos(shuffle(album).map(photo => photo.src(680)));
      })
      .finally(() => clearTimeout(deadline));
    return () => { active = false; clearTimeout(deadline); controller.abort(); };
  }, [category, current, retry]);

  function refresh() {
    setIndex(0);
    setPhotos([]);
    setFailed([]);
    setError(false);
    setRetry(retry + 1);
  }

  return (
    <section className={current ? 'cat-fun' : 'cat-fun is-contents'}>
      <h1>{current ? current[0] : '隨機樂趣'}</h1>
      {!current && <p className="page-intro">挑一個主題，隨手翻幾張今天的圖。</p>}
      <nav className={current ? 'cat-options is-tabs' : 'cat-options is-index'} aria-label="隨機分類">
        {Object.entries(options).map(([key, [title, hint]]) => (
          <Link key={key} to={'/fun/' + key} aria-current={key === category ? 'page' : undefined}>
            <strong>{title}</strong>
            <span>{hint}</span>
          </Link>
        ))}
      </nav>
      {!current && (
        <figure className="contents-photo">
          <img
            src={cover.src(680)}
            srcSet={cover.src(680) + ' 680w, ' + cover.src(1440) + ' 1440w'}
            sizes="(max-width: 760px) 90vw, 36vw"
            width={cover.w}
            height={cover.h}
            alt={cover.alt}
          />
          <figcaption>{cover.caption}</figcaption>
        </figure>
      )}
      {current && (
        <>
          <div className="cat-controls">
            <div className="cat-pager">
              {memes && photos.length > 0 && (
                <>
                  <button type="button" className="btn-quiet" disabled={!index} onClick={() => setIndex(index - 1)}>上一張</button>
                  <span className="status-readout" role="status">{index + 1} / {photos.length}</span>
                  <button type="button" className="btn-quiet" disabled={index === photos.length - 1} onClick={() => setIndex(index + 1)}>下一張</button>
                </>
              )}
            </div>
            <button type="button" className="btn-quiet" disabled={loading} onClick={refresh}>
              {error ? '再試一次' : '換一批'}
            </button>
          </div>
          {loading && <p className="status-note" role="status">正在找圖…</p>}
          {error && (
            <p className="status-note" role="status">
              圖片來源暫時無法連線。{category === 'cats' ? '先看看 TaTa 的照片吧。' : <Link to="/">回首頁看 TaTa</Link>}
            </p>
          )}
          <div className={memes ? 'cat-meme' : 'cat-grid'}>
            {(memes ? photos.slice(index, index + 1) : photos).map((src, i) => failed.includes(src)
              ? <p key={i} className="media-fallback">這張圖片暫時無法顯示。</p>
              : (
                <img
                  key={src + i}
                  src={src}
                  alt={current[0] + ' ' + (index + i + 1)}
                  onError={() => setFailed(prev => [...prev, src])}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ))}
          </div>
        </>
      )}
    </section>
  );
}
