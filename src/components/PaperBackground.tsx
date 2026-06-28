import React from 'react';
import { StyleSheet, View, SafeAreaView, ViewStyle, StatusBar } from 'react-native';
import Svg, { Defs, Pattern, Rect, Line } from 'react-native-svg';

interface PaperBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function PaperBackground({ children, style }: PaperBackgroundProps) {
  return (
    <View style={[styles.container, style]}>
      <StatusBar barStyle="dark-content" backgroundColor="#f6f3eb" />
      {/* Full screen grid SVG */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            {/* Define the repeated grid pattern */}
            <Pattern
              id="grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              {/* Horizontal line */}
              <Line
                x1="0"
                y1="0"
                x2="24"
                y2="0"
                stroke="#e4dfd3"
                strokeWidth="1"
              />
              {/* Vertical line */}
              <Line
                x1="0"
                y1="0"
                x2="0"
                y2="24"
                stroke="#e4dfd3"
                strokeWidth="1"
              />
            </Pattern>
          </Defs>

          {/* Fill background color */}
          <Rect width="100%" height="100%" fill="#f6f3eb" />
          
          {/* Fill with grid pattern */}
          <Rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Left Notebook Red Margin Line */}
          <Line
            x1="45"
            y1="0"
            x2="45"
            y2="100%"
            stroke="#ff9e9e"
            strokeWidth="1.5"
          />
          
          {/* Double left margin for retro notebook look */}
          <Line
            x1="49"
            y1="0"
            x2="49"
            y2="100%"
            stroke="#ff9e9e"
            strokeWidth="0.5"
            strokeDasharray="2,2"
          />
        </Svg>
      </View>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f3eb',
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingLeft: 10, // Slight offset to account for left red notebook line
  },
});
