import React, { useState, useEffect, useRef, forwardRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert, BackHandler } from 'react-native';
import { evaluate } from 'mathjs';
import { BlurView } from 'expo-blur';
import LottieView from 'lottie-react-native';

const BUTTON_TEXT_SIZE = 80;

const getRandomNumbers = (count) => {
  let numbers = [];
  for (let i = 0; i < count; i++) {
    numbers.push(Math.floor(Math.random() * 10));
  }
  return numbers;
};

const generateRandomExpression = (numbers) => {
  const operations = ['+', '-', '×', '÷'];
  let expression = '';
  let remainingNumbers = [...numbers];
  
  expression += remainingNumbers.shift();
  
  while (remainingNumbers.length > 0) {
    const op = operations[Math.floor(Math.random() * operations.length)];
    const nextNum = remainingNumbers[0];
    
    if (op === '÷') {
      if (nextNum === 0 || eval(expression.replace(/×/g, '*').replace(/÷/g, '/')) % nextNum !== 0) {
        continue;
      }
    }
    
    expression += ` ${op} ${remainingNumbers.shift()}`;
  }
  
  try {
    const testResult = evaluate(expression.replace(/×/g, '*').replace(/÷/g, '/'));
    if (isNaN(testResult)) {
      return generateRandomExpression(numbers);
    }
    return expression;
  } catch {
    return generateRandomExpression(numbers);
  }
};

const getTargetResult = (expression) => {
  try {
    const safeExpression = expression.replace(/×/g, '*').replace(/÷/g, '/');
    const result = evaluate(safeExpression);
    return Number.isInteger(result) ? result : parseFloat(result.toFixed(2));
  } catch (error) {
    console.error('Error evaluating expression:', error);
    return 0;
  }
};

const MathsLogic = forwardRef(({ 
  onWrongMove, 
  timer, 
  isGameOver, 
  setIsGameOver,
  navigation,
  onScoreUpdate,
  addTime
}, ref) => {
  const [numbers, setNumbers] = useState([]);
  const [targetExpression, setTargetExpression] = useState('');
  const [targetResult, setTargetResult] = useState(0);
  const [previousNumbers, setPreviousNumbers] = useState([]);
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [timeCount, setTimeCount] = useState(0); // Starts at 0, increments by 1 on correct answer
  const operations = ['+', '-', '×', '÷'];
  const lottieRef = useRef();

  const handleAddTime = () => {
    if (timeCount > 0 && addTime) {
      const secondsToAdd = timeCount * 30; // 30 seconds per count
      lottieRef.current?.play(0, 60);
      addTime(secondsToAdd);
      setMessage(`+${secondsToAdd} seconds added!`);
      setShowMessage(true);
      setTimeCount(0); // Reset count after adding
      setTimeout(() => setShowMessage(false), 1000);
    }
  };

  useEffect(() => {
    resetGame();
  }, []);

  useEffect(() => {
    if (isGameOver) {
      setMessage(`Game Over!\n\n${targetExpression} = ${targetResult}`);
      setShowMessage(true);
    }
  }, [isGameOver]);

  const resetGame = () => {
    const newNumbers = getRandomNumbers(4);
    const newExpression = generateRandomExpression(newNumbers);
    const newResult = getTargetResult(newExpression);
    
    setNumbers(newNumbers);
    setTargetExpression(newExpression);
    setTargetResult(newResult);
    setPreviousNumbers(newNumbers);
    setExpression('');
    setResult(null);
    setMessage('');
    setShowMessage(false);
  };

  const showTemporaryMessage = (msg) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), 2000);
  };

  const handleNumberPress = (number, index) => {
    if (isGameOver) return;
  
    const trimmedExpression = expression.trim();
    const lastChar = trimmedExpression.slice(-1);
  
    if (!lastChar || operations.includes(lastChar)) {
      setExpression((prev) => prev + number);
      const newNumbers = [...numbers];
      newNumbers.splice(index, 1);
      setNumbers(newNumbers);
    } else {
      showTemporaryMessage('Please Tap an Operation');
    }
  };
  
  const handleOperationPress = (operation) => {
    if (isGameOver || !expression.trim()) return;
  
    const trimmedExpression = expression.trim();
    const lastChar = trimmedExpression.slice(-1);
  
    if (!operations.includes(lastChar)) {
      setExpression((prev) => prev + ' ' + operation + ' ');
    } else {
      showTemporaryMessage('Please Tap a Number');
    }
  };

  const handleExpressionPartPress = (index) => {
    if (isGameOver) return;

    const parts = expression.split(' ');
    if (index >= 0 && index < parts.length) {
      const removedPart = parts.splice(index, 1)[0];
      setExpression(parts.join(' '));

      const parsed = parseInt(removedPart);
      if (!isNaN(parsed)) {
        setNumbers((prevNumbers) => [...prevNumbers, parsed]);
      }
    }
  };

  useEffect(() => {
    const trimmedExpression = expression.trim();
    const lastChar = trimmedExpression.slice(-1);

    if (trimmedExpression && !operations.includes(lastChar)) {
      try {
        const safeExpression = trimmedExpression.replace(/×/g, '*').replace(/÷/g, '/');
        const calculatedResult = evaluate(safeExpression);
        setResult(calculatedResult);

        if (numbers.length === 0) {
          if (calculatedResult === targetResult) {
            onScoreUpdate(10);
            showTemporaryMessage('Correct!');
            setTimeCount(prev => prev + 1); // Increment time count by 1 on correct answer
            setTimeout(() => {
              resetGame();
              onWrongMove();
            }, 1000);
          } else {
            onScoreUpdate(-2);
            showTemporaryMessage('Wrong! Try again.');
            setTimeout(() => {
              setNumbers(previousNumbers);
              setExpression('');
            }, 1000);
          }
        }
      } catch (error) {
        setResult('Error');
      }
    } else if (!trimmedExpression) {
      setResult(null);
    }
  }, [expression, numbers]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        confirmExit();
        return true;
      }
    );
    return () => backHandler.remove();
  }, []);

  const confirmExit = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit the game?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Exit', style: 'destructive', onPress: () => navigation.navigate('Home') },
      ],
      { cancelable: false }
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.result}>{result !== null ? result : 'Calculating...'}</Text>
      {!isGameOver && (
        <Text style={styles.header}>Tap to Target: {targetResult}</Text>
      )}

      <View style={styles.timeContainer}>
        <TouchableOpacity 
          onPress={handleAddTime}
          disabled={timeCount === 0}
          activeOpacity={0.7}
        >
          <LottieView
            ref={lottieRef}
            source={require('./assets/img/clock.json')}
            autoPlay={false}
            loop={false}
            style={[
              styles.lottieClock,
              {
                width: 80,
                height: 80,
                top: 40,
                left: 5,
                opacity: timeCount > 0 ? 1 : 0.5,
                borderRadius: 50,
              }
            ]}
          />
          <View style={[
            styles.timeCountBadge,
            { backgroundColor: timeCount > 0 ? '#4CAF50' : 'gray' }
          ]}>
            <Text style={styles.timeCountText}>{timeCount}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.squareBlock}>
        <View style={styles.numbersContainer}>
          <View style={styles.row}>
            {numbers.slice(0, 2).map((num, index) => (
              <TouchableOpacity
                key={index}
                style={styles.numberButton}
                onPress={() => handleNumberPress(num, index)}
              >
                <Text style={styles.buttonText}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            {numbers.slice(2).map((num, index) => (
              <TouchableOpacity
                key={index}
                style={styles.numberButton}
                onPress={() => handleNumberPress(num, index + 2)}
              >
                <Text style={styles.buttonText}>{num}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.operationsContainer}>
        {operations.map((op, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleOperationPress(op)}
            style={{ borderRadius: 35, overflow: 'hidden' }}
          >
            <BlurView intensity={50} tint="light" style={styles.operationButton}>
              <Text style={styles.operationText}>{op}</Text>
            </BlurView>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.expressionContainer}>
        {expression.split(' ').map((part, index) => (
          <TouchableOpacity
            key={index}
            style={styles.expressionPart}
            onPress={() => handleExpressionPartPress(index)}
          >
            <Text style={styles.expressionText}>{part}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Modal transparent visible={showMessage} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={[
              styles.resultMessage, 
              { color: message.includes('Correct') ? 'green' : 'red' }
            ]}>
              {message}
            </Text>
          </View>
        </View>
      </Modal>

      <TouchableOpacity style={styles.exitButton} onPress={confirmExit}>
        <Text style={styles.exitButtonText}>Exit</Text>
      </TouchableOpacity>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 'darkseagreen',
  },
  header: {
    fontSize: 30,
    fontWeight: '600',
    color: 'white',
    marginBottom: 30,
    backgroundColor: 'rgba(56, 83, 9, 0.8)',
    fontFamily: 'ComicNeue-Bold',
    position: 'absolute',
    top: 100,
    right: 90,
  },
  squareBlock: {
    width: 310,
    height: 300,
    borderWidth: 3,
    borderColor: 'gray',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderRadius: 30,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 30,
  },
  numbersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
  },
  numberButton: {
    backgroundColor: 'rgba(56, 83, 9, 0.8)',
    paddingVertical: 23,
    paddingHorizontal: 54,
    borderRadius: 12,
    marginVertical: 2,
    marginHorizontal: 1,
    elevation: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  operationsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 24,
  },
  operationButton: {
    backgroundColor: '#040e04ff',
    width: 75,
    height: 75,
  },
  operationText: {
    color: '#FFF',
    fontSize: 90,
    lineHeight: 60,
    textAlign: 'center',
    fontFamily: 'ComicNeue-Bold',
  },
  expressionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 30,
  },
  expressionPart: {
    backgroundColor: 'darkseagreen',
    padding: 8,
    borderRadius: 8,
    margin: -5,
    borderWidth: 1,
    borderColor: 'darkseagreen',
  },
  expressionText: {
    fontSize: 60,
    marginBottom: -80,
    fontWeight: '500',
    fontFamily: 'ComicNeue-Bold',
  },
  result: {
    fontSize: 40,
    color:'rgba(0, 8, 0, 0.95)',
    fontFamily: 'ComicNeue-Bold',
    top: -10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFF',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
    elevation: 5,
  },
  resultMessage: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 30,
    fontFamily: 'ComicNeue-Bold',
  },
  exitButton: {
    position: 'absolute',
    bottom: 70,
    right: 20,
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 10,
    zIndex: 100,
  },
  exitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 20,
  },
  buttonText: {
    color: '#FFF',
    fontSize: BUTTON_TEXT_SIZE,
    fontWeight: '600',
    textAlign: 'center',
    fontFamily: 'ComicNeue-Bold',
  },
  timeContainer: {
    position: 'absolute',
    top: 650,
    left: 20,
    zIndex: 100,
  },
  timeCountBadge: {
    position: 'absolute',
    top: 82,
    right: 27,
    height: 20,
    width: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeCountText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 17,
    top: -3,
  },
});

export default MathsLogic;