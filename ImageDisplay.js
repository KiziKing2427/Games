import React from 'react';
import { Image, StyleSheet } from 'react-native';

const ImageDisplay = ({ source }) => {
  return <Image source={source} style={styles.image} />;
};

const styles = StyleSheet.create({
  image: {
    width: 300,
    height: 300,
    resizeMode: 'contain',
  },
});

export default ImageDisplay;
