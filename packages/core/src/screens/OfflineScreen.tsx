import { useEffect } from 'react';
import { setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { useAction } from '../input/useAction';
import { usePlatform } from '../platform/PlatformContext';
import { Button } from '../ui/Button';
import { Message } from '../ui/Message';

const RESTART_KEY = 'offline:restart';

/** Replaces the whole app while there is no connection. */
export function OfflineScreen() {
  const platform = usePlatform();

  useAction((action) => {
    if (action === 'back') platform.exit();
  });

  useEffect(() => {
    void setFocus(RESTART_KEY);
  }, []);

  return (
    <Message title="Can’t connect">
      <p>Check your internet connection, then restart the app.</p>
      <Button
        label="Restart app"
        focusKey={RESTART_KEY}
        onSelect={() => window.location.reload()}
      />
    </Message>
  );
}
