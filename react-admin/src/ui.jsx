import EmptyState from './components/feedback/EmptyState'
import ConfirmDialog from './components/feedback/ConfirmDialog'
import StatusBadge from './components/ui/Badge'
import Loader from './components/ui/Loader'
import { imageOf, isImageKey, prettyLabel, statusTone, statusText, formatCellValue, isDateKey, isBoolKey, guessType, formatDate } from './utils/helpers'

export { EmptyState, ConfirmDialog, StatusBadge, Loader }
export { ConfirmDialog as ConfirmModal }
export { Loader as SkeletonRows }
export { imageOf, isImageKey, prettyLabel, statusTone, statusText, formatCellValue, isDateKey, isBoolKey, guessType, formatDate }

export default {
  EmptyState,
  ConfirmModal: ConfirmDialog,
  StatusBadge,
  SkeletonRows: Loader,
  imageOf: (row) => row?.image_url || row?.image || row?.logo || row?.photo || row?.thumbnail || '',
  isImageKey,
  prettyLabel,
}
