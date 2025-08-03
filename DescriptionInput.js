import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

const DescriptionInput = ({ value, onChangeText }) => {
  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder="Describe the image . . ."
      placeholderTextColor="#888" // Lighter color for placeholder text
    />
  );
};

const styles = StyleSheet.create({
  input: {
    width: '100%',
    height: 50, // Increased height for better readability
    borderColor: '#ccc', // Light gray border color
    borderWidth: 1,
    padding: 15, // Increased padding for more space inside the input
    marginVertical: 10,
    borderRadius: 8, // Rounded corners
    backgroundColor: '#fff', // White background color
    shadowColor: '#000', // Shadow color
    shadowOffset: { width: 0, height: 2 }, // Shadow offset
    shadowOpacity: 0.1, // Shadow opacity
    shadowRadius: 5, // Shadow radius
    elevation: 3, // Elevation for Android shadow
    fontSize: 18, // Increased font size for text and placeholder
  },
});

export default DescriptionInput;
