import { modals } from '@mantine/modals';
import i18n from '@/i18n';

/** Styled replacement for window.confirm(): runs onConfirm only if confirmed. */
export function confirmAction(message: string, onConfirm: () => void) {
  modals.openConfirmModal({
    title: i18n.t('common.confirmTitle'),
    children: message,
    labels: {
      confirm: i18n.t('common.confirm'),
      cancel: i18n.t('common.cancel'),
    },
    confirmProps: { color: 'red' },
    withCloseButton: false,
    onConfirm,
  });
}
