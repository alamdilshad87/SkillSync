import { Alert, Platform } from 'react-native';

/** Ask before a destructive action. Uses the native alert, or the browser's confirm on web. */
export function confirmAction({
  title,
  message,
  confirmLabel = 'Continue',
  onConfirm,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
