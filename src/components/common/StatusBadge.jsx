import { getStatusBadgeTone } from '../../constants/orderStatuses';

export function StatusBadge({ status, label = null }) {
  const tone = getStatusBadgeTone(status);
  return <span className={`nc-badge nc-badge-${tone}`}>{label || status}</span>;
}
