import { useEffect } from 'react';

export function UnsavedChangesGuard({ isDirty }) {
  // Warn when user tries to close/refresh the browser tab with unsaved changes
  useEffect(() => {
    function onBeforeUnload(e) {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  return null;
}
