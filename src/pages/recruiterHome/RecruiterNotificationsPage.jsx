import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { debug } from '../../utils/debug.js';
import useScopedRoundedFont from '../../hooks/useScopedRoundedFont.js';
import DashboardShell from '../../components/sections/dashboard/DashboardShell.jsx';
import NotificationsScreen from '../../components/sections/notifications/NotificationsScreen.jsx';
import { useNotificationFeed } from '../../components/sections/notifications/useNotificationFeed.js';

const log = debug('RecruiterNotificationsPage');

/*
 * RecruiterNotificationsPage: `/recruiter/notifications`, the full notifications screen inside the recruiter shell.
 * It is the shared NotificationsScreen (the talent page's list, filters and rows); the recruiter bell's "See everything" and expand button lead here.
 * The filter is the URL (`?filter=unread|jobs|messages|...`). The feed is the same GET /api/notifications call.
 */
const RecruiterNotificationsPage = () => {
  useScopedRoundedFont('data-recruiter-ui');
  const [params, setParams] = useSearchParams();
  const filter = params.get('filter') || null;
  const home = useMemo(
    () => ({
      filter: filter || 'all',
      readAll: false,
      update: (patch) => {
        const next = new URLSearchParams(window.location.search);
        Object.entries(patch).forEach(([key, value]) => {
          if (value) next.set(key, value);
          else next.delete(key);
        });
        setParams(next, { replace: true });
      },
    }),
    [filter, setParams]
  );
  const feed = useNotificationFeed({});
  useEffect(() => {
    log('mount', { filter: home.filter, unread: feed.unreadCount });
  }, [home.filter, feed.unreadCount]);
  return (
    <DashboardShell>
      <NotificationsScreen home={home} feed={feed} />
    </DashboardShell>
  );
};

export default RecruiterNotificationsPage;
