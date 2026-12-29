import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAction } from '../input/useAction';
import { usePlatform } from '../platform/PlatformContext';
import { TopNav } from '../ui/TopNav';
import { HOME_PATH } from './paths';

const SECTIONS = [
  { label: 'Movies', path: HOME_PATH },
  { label: 'TV shows', path: '/tv' },
  { label: 'Search', path: '/search' },
];

/** Top-level sections share this header, which stays mounted while they change. */
export function MainLayout() {
  const platform = usePlatform();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Sections replace each other in history, so Back never replays section changes.
  const open = (path: string) => {
    if (path !== pathname) void navigate(path, { replace: true });
  };

  useAction((action) => {
    if (action !== 'back') return;
    if (pathname === HOME_PATH) platform.exit();
    else open(HOME_PATH);
  });

  return (
    <div className="layout">
      <TopNav items={SECTIONS} current={pathname} onSelect={open} />
      <Outlet />
    </div>
  );
}
