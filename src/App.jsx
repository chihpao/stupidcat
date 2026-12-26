import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import NavBar from './components/NavBar';
import SkinnyFooter from './components/SkinnyFooter';
import HomePage from './pages/HomePage';

const Chat = lazy(() => import('./pages/chatbotpage'));
const Play = lazy(() => import('./pages/InteractiveComponent'));
const Fun = lazy(() => import('./pages/FunComponent'));

function Site() {
  const { pathname, hash } = useLocation();
  const main = useRef(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    const title = { aiagent: '小保聊天', interactive: '貓咪配對', fun: '隨機樂趣' }[pathname.split('/')[1]];
    document.title = (title || 'TaTa 的遊樂場') + ' ｜ Stupid Cat';
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      main.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    if (hash === '#tata' || hash === '#author') document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  const chatting = /^\/aiagent\/?$/i.test(pathname);
  return (
    <div className={chatting ? "cat-shell chatting" : "cat-shell"}>
      <a className="sr-only focus:not-sr-only" href="#main">跳至內容</a>
      {!chatting && <NavBar />}
      <main id="main" tabIndex={-1} ref={main}>
        <Suspense fallback={<p role="status">載入中…</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/aiagent" element={<Chat />} />
            <Route path="/interactive" element={<Play />} />
            <Route path="/fun/:category?" element={<Fun key={pathname} />} />
            <Route path="*" element={<section className="cat-fun"><h1>這裡沒有貓。</h1><Link to="/">回到首頁</Link></section>} />
          </Routes>
        </Suspense>
      </main>
      {!chatting && <SkinnyFooter />}
    </div>
  );
}

export default function App() {
  const base = /^\/stupidcat(\/|$)/.test(location.pathname) ? '/stupidcat' : import.meta.env.BASE_URL;
  return <BrowserRouter basename={base}><Site /></BrowserRouter>;
}
