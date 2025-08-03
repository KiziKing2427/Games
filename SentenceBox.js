import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SentenceBox = ({ word }) => {
  return (
    <View style={styles.container}>
      <Text>{word}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    margin: 5,
    backgroundColor: '#ccc',
    borderRadius: 5,
  },
});

export default SentenceBox;
