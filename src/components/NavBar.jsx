import { Link, NavLink } from 'react-router-dom';

export default function NavBar() {
  return (
    <header className="cat-header">
      <Link className="cat-brand" to="/">
        <img src={import.meta.env.BASE_URL + 'NavBarCat01.png'} width="36" height="36" alt="" />
        <span translate="no">Stupid Cat</span>
      </Link>
      <nav className="cat-nav" aria-label="主要導覽">
        <NavLink to="/fun">隨機樂趣</NavLink>
        <NavLink to="/aiagent">小保聊天</NavLink>
        <a href="https://blog.chihpao.com/">部落格</a>
      </nav>
    </header>
  );
}
