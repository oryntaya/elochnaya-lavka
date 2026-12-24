import { ButtonLink } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { useDocumentTitle } from "../lib/useDocumentTitle";

export function NotFoundPage() {
  useDocumentTitle("Страница не найдена");
  return (
    <EmptyState art="lost" eyebrow="Ошибка 404" title="Такой страницы нет" action={<ButtonLink to="/">В каталог</ButtonLink>}>
      <p className="muted">Возможно, ссылка устарела. Вернитесь в каталог.</p>
    </EmptyState>
  );
}
