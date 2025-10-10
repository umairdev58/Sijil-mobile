import React from 'react';
import { View, Text, StyleSheet, Platform, useColorScheme } from 'react-native';

// Accept generic props so it can be used as FlashMessage MessageComponent
const AppleToast: React.FC<any> = (props) => {
  const message = props?.message || {};
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const palette = getPalette(message.type || 'default', isDark);

  return (
    <View pointerEvents="box-none" style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
            shadowColor: '#000',
          },
        ]}
      >
        {message.message ? (
          <Text style={[styles.title, { color: palette.fg }]} numberOfLines={2}>
            {message.message}
          </Text>
        ) : null}
        {message.description ? (
          <Text style={[styles.desc, { color: palette.sub }]} numberOfLines={3}>
            {message.description}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

function getPalette(
  type: 'default' | 'info' | 'success' | 'danger' | 'warning',
  dark: boolean
) {
  const baseBg = dark ? 'rgba(28,28,30,0.92)' : 'rgba(255,255,255,0.95)';
  const baseBorder = dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  const baseFg = dark ? '#FFFFFF' : '#111827';
  const baseSub = dark ? 'rgba(255,255,255,0.75)' : '#6b7280';

  const tint = {
    info: dark ? '#60a5fa' : '#2563eb',
    success: dark ? '#34d399' : '#059669',
    warning: dark ? '#fbbf24' : '#d97706',
    danger: dark ? '#f87171' : '#dc2626',
    default: dark ? '#a3a3a3' : '#6b7280',
  }[type];

  if (type === 'success') {
    const green = dark ? '#10b981' : '#16a34a';
    const greenBorder = dark ? '#059669' : '#15803d';
    return {
      bg: green,
      border: greenBorder,
      fg: '#ffffff',
      sub: 'rgba(255,255,255,0.9)',
      tint,
    };
  }

  return {
    bg: baseBg,
    border: baseBorder,
    fg: baseFg,
    sub: baseSub,
    tint,
  };
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  container: {
    width: '94%',
    marginTop: Platform.select({ ios: 10, android: 10 }),
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    // subtle iOS-like shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  desc: {
    marginTop: 2,
    fontSize: 12,
  },
});

export default AppleToast;


