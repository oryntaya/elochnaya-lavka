import { ButtonLink } from "../components/ui/Button";
import { credits } from "../data/credits";
import { useDocumentTitle } from "../lib/useDocumentTitle";

export function CreditsPage() {
  useDocumentTitle("Авторы фотографий");
  return (
    <div className="container narrow credits">
      <h1 className="section-title">Авторы фотографий</h1>
      <p className="lead">
        Все фотографии опубликованы авторами под свободными лицензиями. Спасибо им! В демонстрационном магазине снимки иллюстрируют товары.
      </p>
      <ul className="credit-list">
        {credits.map((c) => (
          <li key={c.title}>
            <b>{c.title}</b>
            <span className="muted">
              {" — "}{c.author},{" "}
              {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noreferrer noopener">{c.license}</a> : c.license}
              {", "}
              <a href={c.source} target="_blank" rel="noreferrer noopener">источник</a>
            </span>
          </li>
        ))}
      </ul>
      <ButtonLink to="/">В каталог</ButtonLink>
    </div>
  );
}
