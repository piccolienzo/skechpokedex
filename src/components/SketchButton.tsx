import React, { useState } from 'react';
import { StyleSheet, Text, Pressable, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { HandDrawnBorder } from './HandDrawnBorder';

interface SketchButtonProps {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  backgroundColor?: string;
  borderColor?: string;
  disabled?: boolean;
}

export function SketchButton({
  title,
  onPress,
  style,
  textStyle,
  backgroundColor = '#ffffff',
  borderColor = '#2b2b2b',
  disabled = false,
}: SketchButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      disabled={disabled}
      style={({ pressed }) => [
        styles.buttonContainer,
        // Slide down and right slightly when pressed to simulate mechanical press
        (pressed || isPressed) && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <HandDrawnBorder
        backgroundColor={disabled ? '#e8e8e8' : backgroundColor}
        borderColor={borderColor}
        strokeWidth={1.5}
        overshoot={3}
        doubleLine={true}
        containerStyle={styles.border}
        style={styles.innerButton}
      >
        <Text style={[styles.text, textStyle, disabled && styles.disabledText]}>
          {title}
        </Text>
      </HandDrawnBorder>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    marginVertical: 4,
    // Add tiny shadow that represents the offset pencil shadow
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
    elevation: 2,
  },
  border: {
    width: '100%',
  },
  innerButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ translateY: 1.5 }, { translateX: 1.5 }],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    elevation: 0,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 18,
    color: '#2b2b2b',
  },
  disabledText: {
    color: '#8e8e8e',
  },
});
