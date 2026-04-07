'use client';

import { useEffect, useState } from 'react';
import { browserNotifications, type NotificationOptions } from '@/lib/notifications/browser-notifications';

export function useBrowserNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>(
    browserNotifications.getPermissionStatus()
  );
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    // Check permission status on mount
    setPermission(browserNotifications.getPermissionStatus());
    setIsEnabled(browserNotifications.getPermissionStatus() === 'granted');
  }, []);

  const requestPermission = async () => {
    const granted = await browserNotifications.requestPermission();
    setPermission(granted ? 'granted' : 'denied');
    setIsEnabled(granted);
    return granted;
  };

  const show = (options: NotificationOptions) => {
    if (isEnabled) {
      return browserNotifications.show(options);
    }
    return null;
  };

  return {
    permission,
    isEnabled,
    requestPermission,
    show,
  };
}
