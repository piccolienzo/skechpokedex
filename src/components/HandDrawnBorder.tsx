import React, { useState } from 'react';
import { StyleSheet, View, LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface HandDrawnBorderProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  borderColor?: string;
  strokeWidth?: number;
  backgroundColor?: string;
  overshoot?: number; // How much the sketch lines extend past corners
  doubleLine?: boolean; // Draw a second sketch line for hand-drawn double-outline style
}

export function HandDrawnBorder({
  children,
  style,
  containerStyle,
  borderColor = '#2b2b2b',
  strokeWidth = 2,
  backgroundColor = '#ffffff',
  overshoot = 6,
  doubleLine = true,
}: HandDrawnBorderProps) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setDimensions({ width, height });
  };

  const { width, height } = dimensions;

  // Generate sketchy SVG paths dynamically based on container dimensions
  const renderSketchyBorders = () => {
    if (width === 0 || height === 0) return null;

    const w = width;
    const h = height;
    const o = overshoot;

    // Helper to generate a random wobble between min and max
    // Since we want this to be deterministic and not flicker on every re-render, 
    // we can use small static deviations based on the dimensions or a pseudo-random function.
    // Let's use slight deterministic variations.
    const dev1 = (w % 3) - 1.5; // deviation 1
    const dev2 = (h % 3) - 1.5;
    const dev3 = ((w + h) % 4) - 2;

    // Background fill path - slightly wobbly rectangle
    const bgPath = `
      M 6,6 
      Q ${w / 2},${4 + dev1} ${w - 6},6 
      Q ${w - 4 + dev2},${h / 2} ${w - 6},${h - 6} 
      Q ${w / 2},${h - 4 + dev3} 6,${h - 6} 
      Q ${4 - dev2},${h / 2} 6,6 
      Z
    `;

    // Stroke 1: Outer wobbly outline (overshooting corners)
    // Top border line (left to right)
    const top1 = `M -${o},${5 + dev1} Q ${w / 2},${4 - dev2} ${w + o},${5 - dev3}`;
    // Right border line (top to bottom)
    const right1 = `M ${w - 5 + dev2},-${o} Q ${w - 4 + dev1},${h / 2} ${w - 5 - dev3},${h + o}`;
    // Bottom border line (right to left)
    const bottom1 = `M ${w + o},${h - 5 + dev3} Q ${w / 2},${h - 4 - dev1} -${o},${h - 5 + dev2}`;
    // Left border line (bottom to top)
    const left1 = `M ${5 - dev1},${h + o} Q ${4 + dev3},${h / 2} ${5 + dev2},-${o}`;

    // Stroke 2: Secondary offset outline (double line effect, slightly tighter)
    const top2 = `M -${o - 2},${8 - dev3} Q ${w / 2},${6 + dev1} ${w + o - 2},${7 + dev2}`;
    const right2 = `M ${w - 8 - dev1},-${o - 2} Q ${w - 7 + dev3},${h / 2} ${w - 8 + dev2},${h + o - 2}`;
    const bottom2 = `M ${w + o - 2},${h - 8 - dev2} Q ${w / 2},${h - 7 + dev1} -${o - 2},${h - 8 + dev3}`;
    const left2 = `M ${8 + dev3},${h + o - 2} Q ${7 - dev2},${h / 2} ${8 + dev1},-${o - 2}`;

    return (
      <Svg style={StyleSheet.absoluteFill}>
        {/* Background fill */}
        <Path d={bgPath} fill={backgroundColor} />

        {/* First pass drawing lines */}
        <Path d={top1} stroke={borderColor} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />
        <Path d={right1} stroke={borderColor} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />
        <Path d={bottom1} stroke={borderColor} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />
        <Path d={left1} stroke={borderColor} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />

        {/* Second pass (double sketch line) */}
        {doubleLine && (
          <>
            <Path d={top2} stroke={borderColor} strokeWidth={strokeWidth * 0.75} fill="none" opacity={0.7} strokeLinecap="round" />
            <Path d={right2} stroke={borderColor} strokeWidth={strokeWidth * 0.75} fill="none" opacity={0.7} strokeLinecap="round" />
            <Path d={bottom2} stroke={borderColor} strokeWidth={strokeWidth * 0.75} fill="none" opacity={0.7} strokeLinecap="round" />
            <Path d={left2} stroke={borderColor} strokeWidth={strokeWidth * 0.75} fill="none" opacity={0.7} strokeLinecap="round" />
          </>
        )}
      </Svg>
    );
  };

  return (
    <View style={[styles.wrapper, containerStyle]} onLayout={handleLayout}>
      {renderSketchyBorders()}
      {/* Add padding so children content doesn't overlap the sketchy borders */}
      <View style={[styles.innerContent, style]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  innerContent: {
    padding: 12,
  },
});
