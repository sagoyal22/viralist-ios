import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';

export const registerPushNotifications = async () => {
  if (!Capacitor.isNativePlatform()) {
    console.log('[Push] Not running on native platform');
    return;
  }

  // Listen for successful APNs registration
  await PushNotifications.addListener('registration', async (token) => {
    console.log('[Push] Registration token:', token.value);

    try {
        const {
          data: {session },
        } = await supabase.auth.getSession();
    
        if (!session?.user) {
          console.log('[Push] No logged-in user, token not saved');
          return;
        }
        
        const user = session.user;
    
        
    
        const { error } = await supabase
          .from('push_tokens')
          .upsert(
            {
              user_id: user.id,
              token: token.value,
              platform: 'ios',
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'token',
            }
          );
    
        if (error) {
          console.error('[Push] Failed to save token:', error);
          return;
        }
    
        console.log('[Push] Token saved to Supabase');
      } catch (error) {
        console.error('[Push] Unexpected token save error:', error);
      }
    
    });

  // Listen for registration failures
  await PushNotifications.addListener('registrationError', (error) => {
    console.error('[Push] Registration error:', error);
  });

  // Fires when a notification arrives while the app is running
  await PushNotifications.addListener(
    'pushNotificationReceived',
    (notification) => {
      console.log('[Push] Notification received:', notification);
    }
  );

  // Fires when the user taps a notification
  await PushNotifications.addListener(
    'pushNotificationActionPerformed',
    (action) => {
      console.log('[Push] Notification tapped:', action.notification);

      const route = action.notification.data?.route;

      if (route) {
        window.location.href = route;
      }
    }
  );

  let permissionStatus = await PushNotifications.checkPermissions();

  if (permissionStatus.receive === 'prompt') {
    permissionStatus = await PushNotifications.requestPermissions();
  }

  if (permissionStatus.receive !== 'granted') {
    console.log('[Push] Permission not granted');
    return;
  }

  await PushNotifications.register();

  console.log('[Push] Registration requested');
};