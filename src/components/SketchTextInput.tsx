import { StyleSheet, TextInput, View, TextInputProps, StyleProp, ViewStyle } from 'react-native';
import { HandDrawnBorder } from './HandDrawnBorder';
import Svg, { Path } from 'react-native-svg';

interface SketchTextInputProps extends TextInputProps {
  containerStyle?: StyleProp<ViewStyle>;
}

export function SketchTextInput({ containerStyle, style, ...props }: SketchTextInputProps) {
  return (
    <HandDrawnBorder
      backgroundColor="#ffffff"
      borderColor="#2b2b2b"
      strokeWidth={1.5}
      overshoot={3}
      doubleLine={true}
      containerStyle={[styles.borderContainer, containerStyle]}
      style={styles.innerWrapper}
    >
      <View style={styles.inputContainer}>
        {/* Sketchy Pencil Search Icon */}
        <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={styles.icon}>
          <Path
            d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
            stroke="#555"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M21 21L16.65 16.65"
            stroke="#555"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor="#999999"
          {...props}
        />
      </View>
    </HandDrawnBorder>
  );
}

const styles = StyleSheet.create({
  borderContainer: {
    marginVertical: 6,
    width: '100%',
  },
  innerWrapper: {
    padding: 2,
    paddingHorizontal: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  icon: {
    marginRight: 6,
    opacity: 0.8,
  },
  input: {
    flex: 1,
    fontFamily: 'PatrickHand_400Regular',
    fontSize: 18,
    color: '#2b2b2b',
    paddingVertical: 4,
    height: 40,
  },
});
