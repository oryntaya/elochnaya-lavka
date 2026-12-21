import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">Ёлочная лавка</p>
          <p className="muted">Игрушки, венки и мелочи для уютного Нового года. Учебный проект, заказы не обрабатываются.</p>
        </div>
        <div>
          <p className="footer-title">Доставка</p>
          <p className="muted">Бесплатно от 25&nbsp;000&nbsp;₸ по Казахстану, иначе 1&nbsp;800&nbsp;₸.</p>
        </div>
        <div>
          <p className="footer-title">Информация</p>
          <p><Link to="/credits">Авторы фотографий</Link></p>
        </div>
      </div>
    </footer>
  );
}
