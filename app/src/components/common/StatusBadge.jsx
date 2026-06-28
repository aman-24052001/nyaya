import { STATUS } from '../../data/mockData';
import './common.css';

const LABELS = {
  [STATUS.DRAFT]: 'Draft',
  [STATUS.REVIEW]: 'In review',
  [STATUS.SENT]: 'Sent',
  [STATUS.RESOLVED]: 'Resolved',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      {LABELS[status] || status}
    </span>
  );
}
