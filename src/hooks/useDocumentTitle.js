import { useEffect } from 'react';

export function useDocumentTitle(title, description = '') {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | NovaCart` : 'NovaCart — Discover More. Shop Smarter.';

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    return () => {
      document.title = prevTitle;
    };
  }, [title, description]);
}
