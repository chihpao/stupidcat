import { Link, NavLink } from 'react-router-dom';

export default function NavBar() {
  return (
    <header className="cat-header">
      <Link className="cat-brand" to="/">
        <img src={import.meta.env.BASE_URL + 'NavBarCat01.png'} width="48" height="48" alt="" />
        <span>Stupid Cat</span>
      </Link>
      <nav className="cat-nav" aria-label="主要導覽">
        <NavLink to="/interactive">貓咪配對</NavLink>
        <NavLink to="/fun">隨機樂趣</NavLink>
        <NavLink to="/aiagent">小保聊天</NavLink>
      </nav>
      <a className="cat-author" href="https://blog.chihpao.com/">部落格 ↗</a>
    </header>
  );
}
