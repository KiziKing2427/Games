import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const Result = ({ route, navigation }) => {
  const { isValid } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.resultText}>
        {isValid ? 'Correct!' : 'Try Again!'}
      </Text>
      <Button title="Back to Home" onPress={() => navigation.navigate('Home')} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default Result;
