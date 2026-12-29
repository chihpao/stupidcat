import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { album, shuffle } from '../album';

function deal(pairs) {
  const selected = shuffle(album).slice(0, pairs);
  return shuffle([...selected, ...selected]);
}

function CardBackMark() {
  return (
    <svg
      className="card-mark"
      viewBox="0 0 120 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M25 60c-3-12 0-24 4-32l1-14c0-3 3-4 6-2l13 11c7-2 15-2 22 0l13-11c3-2 6-1 6 2l1 14c4 8 7 20 4 32-5 19-20 26-35 26S30 79 25 60Z" />
      <path d="M40 48c3 2 7 2 10 0M70 48c3 2 7 2 10 0" />
      <path d="M57 57h6l-3 3.5Z" />
      <path d="M53 64c2.5 3 5.5 3 7-1 1.5 4 4.5 4 7 1" />
      <path d="M26 57l-14-3M26 63l-15 2M94 57l14-3M94 63l15 2" />
    </svg>
  );
}

export default function InteractiveComponent() {
  const [pairs, setPairs] = useState(6);
  return (
    <section className="cat-play">
      <h1>貓咪配對</h1>
      <p className="page-intro">一次翻兩張，找出一樣的 TaTa。切換難度可以保留這一局。</p>
      <div className="cat-levels" role="group" aria-label="配對難度">
        {[4, 6, 8].map((n, i) => (
          <button
            type="button"
            key={n}
            aria-pressed={pairs === n}
            onClick={() => setPairs(n)}
          >
            {['暖身', '標準', '挑戰'][i]} {n} 對
          </button>
        ))}
      </div>
      {[4, 6, 8].map(n => (
        <div key={n} hidden={pairs !== n}>
          <Round pairs={n} />
        </div>
      ))}
    </section>
  );
}

function Round({ pairs }) {
  const key = pairs === 6 ? 'tata:best' : 'tata:best:' + pairs;
  const [deck, setDeck] = useState(() => deal(pairs));
  const [visible, setVisible] = useState([]);
  const [matches, setMatches] = useState([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem(key)) || null; }
    catch { return null; }
  });
  const won = matches.length * 2 === deck.length;

  useEffect(() => {
    if (visible.length !== 2) return;
    const id = setTimeout(() => setVisible([]), 1100);
    return () => clearTimeout(id);
  }, [visible]);

  function reset() {
    setDeck(deal(pairs));
    setMoves(0);
    setMatches([]);
    setVisible([]);
  }

  function flip(i) {
    if (visible.length === 2 || visible.includes(i) || matches.includes(deck[i])) return;
    if (!visible.length) return setVisible([i]);
    setMoves(moves + 1);
    if (deck[visible[0]] !== deck[i]) return setVisible([...visible, i]);

    setMatches([...matches, deck[i]]);
    setVisible([]);
    if ((matches.length + 1) * 2 === deck.length && (!best || moves + 1 < best)) {
      setBest(moves + 1);
      try { localStorage.setItem(key, String(moves + 1)); }
      catch { /* 單次遊戲仍會顯示紀錄。 */ }
    }
  }

  return (
    <>
      <div className="cat-controls">
        <span className="status-readout" role="status">
          {won ? '過關' : matches.length + ' / ' + pairs + ' 對'} · {moves} 次{best ? ' · 最佳 ' + best + ' 次' : ''}
        </span>
        <button type="button" className="btn-quiet" onClick={reset}>
          {won ? '再玩一次' : '重新洗牌'}
        </button>
      </div>
      <div className="cat-board">
        {deck.map((photo, i) => {
          const matched = matches.includes(photo);
          const shown = matched || visible.includes(i);
          return (
            <button
              type="button"
              key={i}
              className="memory-card"
              data-flipped={shown}
              data-match={matched}
              aria-disabled={shown || visible.length === 2}
              aria-label={'第 ' + (i + 1) + ' 張，' + (shown ? photo.alt : '蓋牌') + (matched ? '，已配對' : '')}
              onClick={() => flip(i)}
            >
              {shown ? (
                <span className="card-face card-front">
                  <img src={photo.src(680)} width={photo.w} height={photo.h} alt="" />
                </span>
              ) : (
                <span className="card-face card-back">
                  <CardBackMark />
                </span>
              )}
            </button>
          );
        })}
      </div>
      {won && (
        <p role="status" className="cat-win">
          {moves === pairs ? '完美配對。' : '全部找到了。'} 這局翻了 {moves} 次，最佳紀錄 {best} 次。
        </p>
      )}
    </>
  );
}

Round.propTypes = { pairs: PropTypes.number.isRequired };
