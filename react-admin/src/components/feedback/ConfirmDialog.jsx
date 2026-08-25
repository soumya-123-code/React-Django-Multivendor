import Modal from '../ui/Modal'
import Button from '../ui/Button'

const TONE_ICON = {
  danger: 'fa-triangle-exclamation',
  warning: 'fa-triangle-exclamation',
  info: 'fa-circle-info',
  success: 'fa-circle-check',
}

export default function ConfirmDialog({
  open,
  title = 'Confirm action?',
  message = 'This action cannot be undone.',
  tone = 'danger',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onCancel,
  onConfirm,
  confirmIcon,
  cancelIcon = 'fa-times',
  loading,
}) {
  const icon = TONE_ICON[tone] ?? TONE_ICON.warning
  return (
    <Modal open={open} onClose={onCancel} size="sm">
      <div style={{ padding: '4px 0 8px' }}>
        <div style={{
          width: 58, height: 58, borderRadius: 999, margin: '6px auto 18px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: tone === 'danger' ? 'rgba(229,62,62,0.12)' :
            tone === 'warning' ? 'rgba(245,158,11,0.14)' :
            tone === 'success' ? 'rgba(59,183,126,0.14)' : 'rgba(59,130,246,0.14)',
          color: tone === 'danger' ? 'var(--nest-danger)' :
            tone === 'warning' ? 'var(--nest-gold)' :
            tone === 'success' ? 'var(--nest-green)' : 'var(--nest-info)',
          fontSize: 28,
          boxShadow: `0 0 0 8px ${
            tone === 'danger' ? 'rgba(229,62,62,0.05)' :
            tone === 'warning' ? 'rgba(245,158,11,0.05)' :
            tone === 'success' ? 'rgba(59,183,126,0.05)' : 'rgba(59,130,246,0.05)'
          }`,
        }}>
          <i className={`fas ${icon}`} />
        </div>
        <h3 style={{ margin: '0 0 8px', textAlign: 'center' }}>{title}</h3>
        <p style={{ margin: 0, color: 'var(--nest-muted)', textAlign: 'center', lineHeight: 1.55 }}>{message}</p>
      </div>
      <div className="nest-modal-actions" style={{ marginTop: 22 }}>
        <Button variant="ghost" icon={cancelIcon} onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
        <Button
          variant={tone === 'danger' ? 'danger' : tone === 'success' ? 'primary' : 'primary'}
          icon={confirmIcon || (tone === 'danger' ? 'fa-check' : 'fa-arrow-right')}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

export { ConfirmDialog as ConfirmModal }
