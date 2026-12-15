import { useEffect } from 'react';
export function useDocTitle(title) {
  useEffect(() => { document.title = title ? `${title} — Supercomputers.pk` : 'Supercomputers.pk — computing systems specified for your work'; }, [title]);
}
