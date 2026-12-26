import { useEffect, useState } from 'react';
import { album, shuffle } from '../album';

function deal() {
  const selected = shuffle(album).slice(0, 6);
  return shuffle([...selected, ...selected]);
}

export default function InteractiveComponent() {
  const [deck, setDeck] = useState(deal);
  const [visible, setVisible] = useState([]);
  const [matches, setMatches] = useState([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem('tata:best')) || null; }
    catch { return null; }
  });
  const won = matches.length * 2 === deck.length;

  useEffect(() => {
    if (visible.length !== 2) return;
    const id = setTimeout(() => setVisible([]), 1100);
    return () => clearTimeout(id);
  }, [visible]);

  function reset() {
    setDeck(deal());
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
      try { localStorage.setItem('tata:best', String(moves + 1)); }
      catch { /* 單次遊戲仍會顯示紀錄。 */ }
    }
  }

  return (
    <section className="cat-play">
      <h1>貓咪配對</h1>
      <p>一次翻兩張，找出六對一模一樣的 TaTa。翻得越少越厲害！</p>
      <div className="cat-controls">
        <span role="status">{won ? '過關！' : matches.length + ' / 6 對'} · {moves} 次{best && ' · 最佳 ' + best + ' 次'}</span>
        <button onClick={reset}>{won ? '再玩一次' : '重新洗牌'}</button>
      </div>
      <div className="cat-board">
        {deck.map((photo, i) => {
          const matched = matches.includes(photo);
          const shown = matched || visible.includes(i);
          return (
            <button key={i} data-match={matched} aria-disabled={shown || visible.length === 2}
              aria-label={'第 ' + (i + 1) + ' 張，' + (shown ? photo.alt : '翻牌') + (matched ? '，已配對' : '')}
              onClick={() => flip(i)}>
              {shown ? <img src={photo.src(680)} alt="" /> : '?'}
            </button>
          );
        })}
      </div>
    </section>
  );
}
