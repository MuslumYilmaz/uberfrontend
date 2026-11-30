// Wrong (task 1): the host goes at the start of the body instead of the end.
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
  document.body.prepend(host);

  return new Promise((resolve) => {
    const app = createApp(ConfirmDialog, {
      ...options,
      onClose: (confirmed: boolean) => {
        app.unmount();
        host.remove();
        opener?.focus();
        resolve(confirmed);
      },
    });
    app.mount(host);
    host.querySelector<HTMLElement>('.dialog-ok')?.focus();
  });
}
