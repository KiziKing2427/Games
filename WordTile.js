import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Image, Animated } from 'react-native';

const WordTile = ({ word, onPress, imageSource }) => {
  const moveAnim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    Animated.timing(moveAnim, {
      toValue: -500,
      duration: 100,
      useNativeDriver: true,
    }).start(() => {
      moveAnim.setValue(0);
      onPress();
    });
  };

  return (
    <TouchableOpacity onPress={handlePress}>
      <Animated.View style={[styles.container, { transform: [{ translateY: moveAnim }] }]}>
        {imageSource && <Image source={imageSource} style={styles.image} />}
        <Text style={styles.text}>{word}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 7,
    paddingVertical: -2,
    marginVertical: 3,
    marginHorizontal: 2,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 4,
    borderColor: 'bisque',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5, // Adjust padding to accommodate multi-line text
    flexDirection: 'row',
    flexWrap: 'wrap', // Enable wrapping for longer text
    maxWidth: '100%', // Ensure the tile doesn't exceed screen width
  },
  text: {
    fontSize: 27,
    color: '#333',
    textAlign: 'center', // Center-align text within the tile
    fontFamily: 'ComicSansMS',
  },
  image: {
    width: 20,
    height: 20,
    marginRight: 5,
  },
});

export default WordTile;
