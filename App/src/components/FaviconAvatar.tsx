/**
 * Favicon avatar — renders the target site's real favicon (via DuckDuckGo,
 * falling back to Google's icon service), then to the host's first letter when
 * neither is reachable.
 */

import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

interface FaviconAvatarProps {
  host: string;
  size?: number;
}

function sourcesFor(host: string): string[] {
  const domain = host.replace(/^www\./i, '');
  return [
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
  ];
}

export function FaviconAvatar({ host, size = 44 }: FaviconAvatarProps) {
  const { palette, typography, radius } = useTheme();
  const [attempt, setAttempt] = useState(0);

  const sources = React.useMemo(() => sourcesFor(host), [host]);
  const showLetter = attempt >= sources.length;
  const letter = (host.charAt(0) || '?').toUpperCase();

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.surfaceAlt,
          borderColor: palette.stroke,
        },
      ]}
      accessibilityElementsHidden
    >
      {showLetter ? (
        <Text style={[styles.letter, { color: palette.primary, fontFamily: typography.fonts.monoBold, fontSize: size * 0.42 }]}>
          {letter}
        </Text>
      ) : (
        <Image
          source={{ uri: sources[attempt] }}
          style={[styles.image, { width: size * 0.68, height: size * 0.68, borderRadius: radius.chip }]}
          resizeMode="contain"
          onError={() => setAttempt((a) => a + 1)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  image: {
    backgroundColor: 'transparent',
  },
  letter: {
    lineHeight: undefined,
  },
});