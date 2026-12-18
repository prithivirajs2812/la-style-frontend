// src/utils/toast.js
// Tiny toast API:  toast.success('Saved')   toast.error('Could not save')
//                  toast.success('Removed', { action: { label: 'Undo', onClick: () => ... } })
import useToastStore from '../store/useToastStore';

const show = (type, message, opts = {}) =>
  useToastStore.getState().push({ type, message, duration: type === 'error' ? 6000 : 3500, ...opts });

const toast = {
  success: (m, o) => show('success', m, o),
  error: (m, o) => show('error', m, o),
  info: (m, o) => show('info', m, o),
  dismiss: (id) => useToastStore.getState().dismiss(id),
};

export default toast;
