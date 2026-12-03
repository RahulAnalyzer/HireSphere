import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchNotifications, markAllRead, markRead } from '../../features/notifications/notificationsSlice.js';
import EmptyState from '../../components/common/EmptyState.jsx';
import { btnGhost, card } from '../../utils/ui.js';
import { fmtDateTime } from '../../utils/format.js';

export default function Notifications() {
  const dispatch = useDispatch();
  const { items, unread } = useSelector((s) => s.notifications);
  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications {unread > 0 && <span className="text-base text-stone-500">({unread} unread)</span>}</h1>
        {unread > 0 && <button className={btnGhost} onClick={() => dispatch(markAllRead())}>Mark all as read</button>}
      </div>
      {!items.length && <EmptyState title="Nothing new right now" hint="Updates about your applications and interviews will show up here." />}
      <ul className="space-y-2">
        {items.map((n) => (
          <li key={n._id} className={`${card} flex items-start justify-between gap-3 py-3 ${n.isRead ? 'opacity-70' : 'border-brand-200 bg-brand-50/40'}`}>
            <div>
              <p className="text-sm">{n.link ? <Link to={n.link} onClick={() => dispatch(markRead(n._id))} className="hover:underline">{n.message}</Link> : n.message}</p>
              <p className="text-xs text-stone-500">{fmtDateTime(n.createdAt)}</p>
            </div>
            {!n.isRead && <button className="shrink-0 text-xs text-brand-600" onClick={() => dispatch(markRead(n._id))}>Mark read</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
