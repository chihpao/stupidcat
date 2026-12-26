import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { album, shuffle } from '../album';

function deal(pairs) {
  const selected = shuffle(album).slice(0, pairs);
  return shuffle([...selected, ...selected]);
}

export default function InteractiveComponent() {
  const [pairs, setPairs] = useState(6);
  return (
    <section className="cat-play">
      <h1>貓咪配對</h1>
      <p>一次翻兩張，找出一樣的 TaTa。切換難度可以保留這一局。</p>
      <div className="cat-levels" role="group" aria-label="配對難度">
        {[4,6,8].map((n,i)=><button key={n} aria-pressed={pairs===n} onClick={()=>setPairs(n)}>
          {['暖身','標準','挑戰'][i]} · {n} 對
        </button>)}
      </div>
      {[4,6,8].map(n=><div key={n} hidden={pairs!==n}><Round pairs={n}/></div>)}
    </section>
  );
}

function Round({ pairs }) {
  const key = pairs===6 ? 'tata:best' : 'tata:best:'+pairs;
  const [deck, setDeck] = useState(()=>deal(pairs));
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
        <span role="status">{won ? '過關！' : matches.length + ' / ' + pairs + ' 對'} · {moves} 次{best && ' · 最佳 ' + best + ' 次'}</span>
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
      {won && <p role="status" className="cat-win">{moves===pairs?'完美配對！':'全部找到啦！'} 這局翻了 {moves} 次，最佳紀錄 {best} 次。</p>}
    </>
  );
}

Round.propTypes = { pairs: PropTypes.number.isRequired };
