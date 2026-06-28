import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

export type DoodleName = 'pokeball' | 'pencil' | 'star' | 'arrow' | 'swirl' | 'pencil-shading';

interface DoodleProps {
  name: DoodleName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

export function Doodle({ name, size = 48, color = '#2b2b2b', style }: DoodleProps) {
  const renderDoodleSvg = () => {
    switch (name) {
      case 'pokeball':
        // A hand-drawn pokeball sketch
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            {/* Outer wobbly circle */}
            <Path
              d="M 50,8 A 42,42 0 0,0 8,50 A 42,42 0 0,0 50,92 A 42,42 0 0,0 92,50 A 42,42 0 0,0 50,8 Z"
              stroke={color}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
            {/* Outer wobbly double outline stroke for sketch effect */}
            <Path
              d="M 51,10 A 40,40 0 0,0 11,50 A 40,40 0 0,0 51,90 A 40,40 0 0,0 91,50 A 40,40 0 0,0 51,10 Z"
              stroke={color}
              strokeWidth="1.8"
              fill="none"
              opacity={0.65}
              strokeLinecap="round"
            />
            {/* Center horizontal line (split in two for the button) */}
            <Path
              d="M 9,49 L 36,49 M 9.5,51.5 L 35,51.5"
              stroke={color}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <Path
              d="M 64,49 L 91,49 M 65,51.5 L 90.5,51.5"
              stroke={color}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Center wobbly outer button */}
            <Path
              d="M 50,36 A 14,14 0 1,0 50,64 A 14,14 0 1,0 50,36 Z"
              stroke={color}
              strokeWidth="3"
              fill="#ffffff"
            />
            {/* Center inner button */}
            <Circle
              cx="50"
              cy="50"
              r="6"
              stroke={color}
              strokeWidth="2.5"
              fill="none"
            />
            {/* Little reflection doodle highlight */}
            <Path
              d="M 28,26 Q 36,18 45,17"
              stroke={color}
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'pencil':
        // A hand-drawn pencil icon
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            {/* Pencil body */}
            <Path
              d="M 25,80 L 80,25 C 81.5,23.5 81.5,21 80,19.5 L 70.5,10 C 69,8.5 66.5,8.5 65,10 L 10,65 Z"
              stroke={color}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            {/* Tip section */}
            <Path
              d="M 10,65 L 25,80 M 10,65 L 5,85 L 25,80"
              stroke={color}
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            {/* Graphite tip filled */}
            <Path
              d="M 5,85 L 10,80 L 15,85 Z"
              fill={color}
            />
            {/* Eraser cap */}
            <Path
              d="M 65,10 L 75,20"
              stroke={color}
              strokeWidth="3"
            />
            {/* Speed/doodle lines under pencil */}
            <Path
              d="M 5,90 Q 25,92 50,88"
              stroke={color}
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'star':
        // Hand-sketched star
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            <Path
              d="M 50,5 L 63,38 L 97,38 L 69,57 L 80,90 L 50,70 L 20,90 L 31,57 L 3,38 L 37,38 Z"
              stroke={color}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Double sketchy loop inside star */}
            <Path
              d="M 48,9 L 61,39 L 93,39 L 67,58 L 77,87 L 48,68 L 23,87 L 33,58 L 7,39 L 39,39 Z"
              stroke={color}
              strokeWidth="1.5"
              fill="none"
              opacity={0.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );

      case 'arrow':
        // A hand-drawn sketchy pointing arrow
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            <Path
              d="M 10,50 C 35,52 65,48 85,50"
              stroke={color}
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M 65,30 Q 75,45 88,50 Q 75,55 65,70"
              stroke={color}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
            {/* Secondary overshoot stroke */}
            <Path
              d="M 68,33 Q 75,46 84,49"
              stroke={color}
              strokeWidth="2"
              fill="none"
              opacity={0.7}
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'swirl':
        // Sketched swirly line decoration
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            <Path
              d="M 10,50 Q 25,20 45,35 T 60,65 T 75,40 T 90,50"
              stroke={color}
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M 15,55 Q 26,24 43,38"
              stroke={color}
              strokeWidth="1.5"
              fill="none"
              opacity={0.5}
              strokeLinecap="round"
            />
          </Svg>
        );

      case 'pencil-shading':
        // Doodle of pencil hatchings (scribbles)
        return (
          <Svg width={size} height={size} viewBox="0 0 100 100" style={style}>
            <Path
              d="M 10,15 L 35,40 M 20,10 L 50,40 M 35,10 L 65,40 M 50,10 L 80,40 M 65,15 L 90,40"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <Path
              d="M 15,35 L 40,10 M 25,45 L 55,15 M 40,45 L 70,15 M 55,45 L 85,15 M 70,40 L 95,15"
              stroke={color}
              strokeWidth="1"
              opacity={0.5}
              strokeLinecap="round"
            />
          </Svg>
        );

      default:
        return null;
    }
  };

  return renderDoodleSvg();
}
