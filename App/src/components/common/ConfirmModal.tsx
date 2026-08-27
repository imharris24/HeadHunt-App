/**
 * ConfirmModal — accessible destructive-confirmation dialog with a loading
 * state on the confirm action.
 */

import React from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const { palette, typography, radius, shadows } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={loading ? undefined : onCancel}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card, ...shadows.raised(palette) },
          ]}
          accessibilityViewIsModal
          testID="confirm-modal"
        >
          <View style={[styles.iconWrap, { backgroundColor: palette.surfaceAlt, borderRadius: radius.pill }]}>
            <Feather name="alert-triangle" size={22} color={palette.danger} />
          </View>
          <Text style={[styles.title, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]}>{title}</Text>
          <Text style={[styles.message, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>{message}</Text>

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              disabled={loading}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip, opacity: loading ? 0.5 : pressed ? 0.7 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              testID="confirm-cancel"
            >
              <Text style={[styles.buttonText, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              disabled={loading}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: palette.danger, borderRadius: radius.chip, opacity: pressed ? 0.8 : 1 },
              ]}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              testID="confirm-ok"
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={[styles.buttonText, { fontFamily: typography.fonts.bodySemiBold, color: '#FFFFFF' }]}>
                  {confirmLabel}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    alignItems: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    alignSelf: 'stretch',
  },
  button: {
    flex: 1,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    lineHeight: 20,
  },
});