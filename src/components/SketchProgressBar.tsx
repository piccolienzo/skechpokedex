import React, { useState } from 'react';
import { StyleSheet, View, Text, LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { HandDrawnBorder } from './HandDrawnBorder';

interface SketchProgressBarProps {
  value: number;
  maxValue?: number;
  color?: string;
  label?: string;
}

export function SketchProgressBar({
  value,
  maxValue = 150, // standard Pokemon stat max for display scaling
  color = '#3b82f6',
  label,
}: SketchProgressBarProps) {
  const [containerWidth, setContainerWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  // Clamp ratio between 0 and 1
  const ratio = Math.min(Math.max(value / maxValue, 0), 1);
  const progressWidth = containerWidth ? containerWidth * ratio : 0;

  // Generate the zigzag "scribble" path for the progress fill
  const renderScribbleFill = () => {
    if (progressWidth < 6) return null;

    const h = 16; // height of the fill area
    let pathD = '';
    const step = 5; // how dense the scribble lines are

    // Generate zigzag path to look like pencil shading
    for (let x = 4; x <= progressWidth - 4; x += step) {
      // Add slight random variations for hand-drawn look
      const topY = 2 + (x % 3);
      const bottomY = h - 2 - ((x + 1) % 3);
      
      if (x === 4) {
        pathD += `M ${x},${topY} L ${x + step / 2},${bottomY}`;
      } else {
        pathD += ` L ${x},${topY} L ${x + step / 2},${bottomY}`;
      }
    }

    return (
      <Svg style={StyleSheet.absoluteFill}>
        <Path
          d={pathD}
          stroke={color}
          strokeWidth={1.8}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  };

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={styles.labelText}>{label}</Text>
          <Text style={styles.valueText}>{value}</Text>
        </View>
      )}
      
      {/* Outer hand-drawn border for the progress bar track */}
      <HandDrawnBorder
        backgroundColor="#ffffff"
        borderColor="#555"
        strokeWidth={1.2}
        overshoot={2}
        doubleLine={false}
        containerStyle={styles.barTrack}
        style={styles.barInner}
      >
        <View style={styles.fillContainer} onLayout={handleLayout}>
          {renderScribbleFill()}
        </View>
      </HandDrawnBorder>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  labelText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#555',
    textTransform: 'uppercase',
  },
  valueText: {
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 16,
    color: '#2b2b2b',
    fontWeight: 'bold',
  },
  barTrack: {
    width: '100%',
    height: 22,
  },
  barInner: {
    padding: 0,
    height: '100%',
    justifyContent: 'center',
  },
  fillContainer: {
    width: '100%',
    height: 16,
    position: 'relative',
    overflow: 'hidden',
  },
});
