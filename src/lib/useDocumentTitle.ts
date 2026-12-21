import { useEffect } from "react";

const BASE = "Ёлочная лавка";

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE}` : `${BASE} — новогодние игрушки и декор`;
  }, [title]);
}
