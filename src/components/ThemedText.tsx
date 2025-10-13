import React from 'react';
import { Text, TextProps, StyleProp, TextStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface ThemedTextProps extends TextProps {
  style?: StyleProp<TextStyle>;
}

const ThemedText: React.FC<ThemedTextProps> = ({ style, children, ...rest }) => {
  const { colors } = useTheme();
  return (
    <Text
      {...rest}
      style={[{ color: colors.onSurface }, style]}
    >
      {children}
    </Text>
  );
};

export default ThemedText;


