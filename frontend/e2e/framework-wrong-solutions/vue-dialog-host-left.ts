// Wrong (task 2): the dialog unmounts but its empty host stays in the body.
import { createApp } from 'vue';
import ConfirmDialog from './ConfirmDialog.vue';

export interface DialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
}

/** Mounts a ConfirmDialog on demand and resolves with its answer once it is gone again. */
export function createDialog(options: DialogOptions): Promise<boolean> {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const host = document.createElement('div');
  host.className = 'dialog-host';
  document.body.appendChild(host);

  return new Promise((resolve) => {
    const app = createApp(ConfirmDialog, {
      ...options,
      onClose: (confirmed: boolean) => {
        app.unmount();
        opener?.focus();
        resolve(confirmed);
      },
    });
    app.mount(host);
    host.querySelector<HTMLElement>('.dialog-ok')?.focus();
  });
}
