import React, { useState, useEffect } from 'react';
import { View, Animated, StyleSheet, Text } from 'react-native';

const AnimatedCoin = ({ coinsSettings, onAnimationComplete }) => {
  const [coinsAnimations] = useState(Array(coinsSettings.length).fill().map(() => new Animated.Value(0)));

  useEffect(() => {
    const animateCoins = coinsAnimations.map((animation, index) => {
      return Animated.timing(animation, {
        toValue: 1,
        duration: coinsSettings[index].duration || 1000,
        useNativeDriver: false,
      });
    });

    Animated.stagger(100, animateCoins).start(() => {
      if (onAnimationComplete && typeof onAnimationComplete === 'function') {
        const totalScoreIncrement = coinsSettings.reduce((total, coin) => total + coin.scoreIncrement, 0);
        onAnimationComplete(totalScoreIncrement);
      }
    });

    return () => {
      animateCoins.forEach(animation => animation.stop());
    };
  }, []);

  return (
    <View style={styles.container}>
      {coinsAnimations.map((animation, index) => (
        <Animated.View
          key={index}
          style={[
            styles.coin,
            {
              opacity: animation.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [1, 0.5, 0],
              }),
              transform: [
                {
                  translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 50], // Adjust the final vertical position if needed
                  }),
                },
                {
                  translateX: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50 * index, -50 * index], // Adjust the horizontal position here
                  }),
                },
                {
                  scale: animation.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [1, 0.5, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.text}>{coinsSettings[index].scoreIncrement} points</Text>
        </Animated.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coin: {
    width: 70,
    height: 70,
    borderRadius: 70,
    backgroundColor: 'gold', // Color of the coin
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'black',
    shadowOffset: {
      width: 20,
      height: 20,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
    marginHorizontal: 5,
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'gray',
  },
});

export default AnimatedCoin;
