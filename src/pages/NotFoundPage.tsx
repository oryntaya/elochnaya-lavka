import { Link } from "react-router-dom";
import { useDocumentTitle } from "../lib/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Страница не найдена");
  return (
    <div className="container narrow empty">
      <p className="eyebrow">Ошибка 404</p>
      <h1>Такой страницы нет</h1>
      <p className="muted">Возможно, ссылка устарела. Вернитесь в каталог.</p>
      <Link to="/" className="btn">В каталог</Link>
    </div>
  );
}
