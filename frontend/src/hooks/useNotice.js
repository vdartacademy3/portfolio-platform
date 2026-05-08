import { useState } from 'react';

export function useNotice() {
  const [notices, setNotices] = useState([]);

  function showNotice(message, type = 'success') {
    const id = Date.now();
    setNotices((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setNotices((prev) => prev.filter((n) => n.id !== id)), 4000);
  }

  function dismissNotice(id) {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }

  return { notices, showNotice, dismissNotice };
}
