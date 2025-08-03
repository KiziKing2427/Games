import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  Text, 
  PanResponder, 
  BackHandler, 
  TouchableOpacity, 
  Alert, 
  Platform,
  useWindowDimensions,
  Dimensions
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ConnectDots = ({ onWrongMove }) => {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  
  // Device and orientation detection
  const isTablet = width >= 768;
  const isLargeTablet = width >= 1024;
  const [orientation, setOrientation] = useState(
    Dimensions.get('window').width > Dimensions.get('window').height ? 'landscape' : 'portrait'
  );

  // Responsive scaling function
  const scaleSize = (size) => {
    const baseWidth = 375; // Base width for scaling (iPhone 6/7/8)
    const scaleFactor = Math.min(width, height) / baseWidth;
    return Math.max(size * scaleFactor, size); // Ensure minimum size
  };

  // Game constants with responsive values
  const CIRCLE_RADIUS = scaleSize(isTablet ? 20 : 25);
  const OUTER_CIRCLE_RADIUS = Math.min(width, height) * (isTablet ? 0.22 : 0.28);
  const CENTER_X = width / 2;
  const CENTER_Y = height / 2;

  // Ball positions with responsive offsets
  const BALL_POSITION_OFFSETS = [
    { color: 'blue', offset: { x: width * (isTablet ? 0.08 : 0.02), y: -height * (isTablet ? 0.29 : 0.34) } },
    { color: 'green', offset: { x: -width * (isTablet ? 0.14 : 0.18), y: -height * (isTablet ? 0.03 : 0.02) } },//green down
    { color: 'red', offset: { x: width * (isTablet ? 0.02 : 0.02), y: -height * (isTablet ? -0.08 : -0.12) } },// red down
    { color: 'blue', offset: { x: -width * (isTablet ? 0.15 : 0.10), y: -height * (isTablet ? -0.12 : -0.15) } }, // blue down
    { color: 'green', offset: { x: width * (isTablet ? 0.22 : 0.28), y: -height * (isTablet ? 0.245 : 0.297) } },// green up
    { color: 'red', offset: { x: width * (isTablet ? 0.17 : 0.20), y: -height * (isTablet ? -0.02 : 0.01) } },
    { color: 'purple', offset: { x: -width * (isTablet ? 0.31 : 0.30), y: -height * (isTablet ? 0.09 : 0.16) } },// purple up
    { color: 'purple', offset: { x: width * (isTablet ? 0.12 : 0.10), y: -height * (isTablet ? -0.340 : -0.35) } }, //purple down
  ];

  // Default lines with responsive positions
  const defaultLines = [
    {
      id: 'default1',
      points: [
        { x: CENTER_X - width * (isTablet ? 0.44 : 0.47), y: CENTER_Y + height * (isTablet ? 0.33 : 0.35) },
        { x: CENTER_X + width * (isTablet ? 0.44 : 0.47), y: CENTER_Y + height * (isTablet ? 0.33 : 0.35) },
      ],
      color: 'black',
    },
    {
      id: 'default2',
      points: [
        { x: CENTER_X - width * (isTablet ? 0.44 : 0.47), y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
        { x: CENTER_X + width * (isTablet ? 0.44 : 0.47), y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
      ],
      color: 'black',
    },
    {
      id: 'default3',
      points: [
        { x: CENTER_X + width * (isTablet ? 0.44 : 0.47), y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
        { x: CENTER_X + width * (isTablet ? 0.44 : 0.47), y: CENTER_Y + height * (isTablet ? 0.33 : 0.35) },
      ],
      color: 'black',
    },
    {
      id: 'default4',
      points: [
        { x: CENTER_X - width * (isTablet ? 0.44 : 0.47), y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
        { x: CENTER_X - width * (isTablet ? 0.44 : 0.47), y: CENTER_Y + height * (isTablet ? 0.33 : 0.35) },
      ],
      color: 'black',
    },
    {
      id: 'default5',
      points: [
        { x: CENTER_X, y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
        { x: CENTER_X, y: CENTER_Y - height * (isTablet ? 0.28 : 0.33) },
      ],
      color: 'black',
    },
    {
      id: 'default6',
      points: [
        { x: CENTER_X + width * 0.02, y: CENTER_Y + height * (isTablet ? 0.33 : 0.35) },
        { x: CENTER_X + width * 0.02, y: CENTER_Y + height * (isTablet ? 0.27 : 0.29) },
      ],
      color: 'black',
    },
    {
      id: 'default7',
      points: [
        { x: CENTER_X - width * (isTablet ? 0.32 : 0.30), y: CENTER_Y - height * (isTablet ? 0.33 : 0.38) },
        { x: CENTER_X - width * (isTablet ? 0.32 : 0.30), y: CENTER_Y - height * (isTablet ? 0.28 : 0.33) },
      ],
      color: 'black',
    },
  ];

  // Game state
  const [lines, setLines] = useState([]);
  const [currentPoints, setCurrentPoints] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [currentColor, setCurrentColor] = useState(null);
  const [showWrongMoveMessage, setShowWrongMoveMessage] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const timeoutRef = useRef(null);

  // Handle orientation changes
  useEffect(() => {
    const updateOrientation = ({ window }) => {
      setOrientation(window.width > window.height ? 'landscape' : 'portrait');
    };
    
    const subscription = Dimensions.addEventListener('change', updateOrientation);
    return () => subscription?.remove();
  }, []);

  // Initialize balls positions
  const getBallPosition = (index) => {
    const angle = (index * Math.PI) / 4;
    const basePosition = {
      x: CENTER_X + OUTER_CIRCLE_RADIUS * Math.cos(angle),
      y: CENTER_Y + OUTER_CIRCLE_RADIUS * Math.sin(angle),
    };
    const offset = BALL_POSITION_OFFSETS[index].offset;
    return {
      x: basePosition.x + offset.x,
      y: basePosition.y + offset.y,
    };
  };

  const balls = BALL_POSITION_OFFSETS.map((offset, index) => ({
    color: offset.color,
    position: getBallPosition(index),
  }));

  // Reset game to initial state
  const resetGame = () => {
    setLines([...defaultLines]);
    setCurrentPoints([]);
    setDragging(false);
    setCurrentColor(null);
    setShowWrongMoveMessage(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Check if a point is on a line
  const isPointOnLine = (point, line) => {
    const tolerance = Platform.select({
      ios: isTablet ? 18 : 14,
      android: isTablet ? 16 : 12,
      default: 15,
    });
    
    for (let i = 0; i < line.points.length - 1; i++) {
      const p1 = line.points[i];
      const p2 = line.points[i + 1];
      const lineLength = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
      const distance = Math.sqrt(Math.pow(point.x - p1.x, 2) + Math.pow(point.y - p1.y, 2)) + 
                      Math.sqrt(Math.pow(point.x - p2.x, 2) + Math.pow(point.y - p2.y, 2));
      if (Math.abs(distance - lineLength) < tolerance) {
        return true;
      }
    }
    return false;
  };

  // Check if two lines intersect
  const doLinesIntersect = (p1, q1, p2, q2) => {
    const orientation = (p, q, r) => {
      const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
      if (val === 0) return 0;
      return val > 0 ? 1 : 2;
    };

    const onSegment = (p, q, r) => {
      return r.x <= Math.max(p.x, q.x) && r.x >= Math.min(p.x, q.x) &&
             r.y <= Math.max(p.y, q.y) && r.y >= Math.min(p.y, q.y);
    };

    const o1 = orientation(p1, q1, p2);
    const o2 = orientation(p1, q1, q2);
    const o3 = orientation(p2, q2, p1);
    const o4 = orientation(p2, q2, q1);

    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && onSegment(p1, q1, p2)) return true;
    if (o2 === 0 && onSegment(p1, q1, q2)) return true;
    if (o3 === 0 && onSegment(p2, q2, p1)) return true;
    if (o4 === 0 && onSegment(p2, q2, q1)) return true;

    return false;
  };

  // Check if lines of different colors intersect
  const doColorsIntersect = (line1, line2) => {
    for (let i = 0; i < line1.points.length - 1; i++) {
      const p1 = line1.points[i];
      const q1 = line1.points[i + 1];
      for (let j = 0; j < line2.points.length - 1; j++) {
        const p2 = line2.points[j];
        const q2 = line2.points[j + 1];
        if (doLinesIntersect(p1, q1, p2, q2)) {
          return true;
        }
      }
    }
    return false;
  };

  // Check if line intersects with balls of different colors
  const isBallIntersected = (line, balls) => {
    for (const ball of balls) {
      if (line.color !== ball.color) {
        for (let i = 0; i < line.points.length - 1; i++) {
          const p1 = line.points[i];
          const p2 = line.points[i + 1];
          const distance = Math.sqrt(Math.pow(ball.position.x - p1.x, 2) + Math.pow(ball.position.y - p1.y, 2)) + 
                          Math.sqrt(Math.pow(ball.position.x - p2.x, 2) + Math.pow(ball.position.y - p2.y, 2));
          if (Math.abs(distance - Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))) < CIRCLE_RADIUS) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Check if all balls are properly connected
  const checkCompletion = (lines, balls) => {
    const ballConnections = balls.map(ball => ({
      color: ball.color,
      connected: false,
    }));

    for (const line of lines) {
      const startBall = balls.find(ball =>
        Math.hypot(ball.position.x - line.points[0].x, ball.position.y - line.points[0].y) < CIRCLE_RADIUS
      );
      const endBall = balls.find(ball =>
        Math.hypot(ball.position.x - line.points[line.points.length - 1].x, ball.position.y - line.points[line.points.length - 1].y) < CIRCLE_RADIUS
      );

      if (startBall && endBall && startBall.color === endBall.color) {
        ballConnections.forEach(ball => {
          if (ball.color === startBall.color) {
            ball.connected = true;
          }
        });
      }
    }

    return ballConnections.every(ball => ball.connected);
  };

  // Generate SVG path string
  const getPathD = (points) => {
    if (points.length === 0) return '';
    let d = `M${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L${points[i].x},${points[i].y}`;
    }
    return d;
  };

  // Get the ball at a specific position
  const getTouchedBall = (x, y) => {
    for (const ball of balls) {
      const distance = Math.sqrt(
        Math.pow(ball.position.x - x, 2) + Math.pow(ball.position.y - y, 2)
      );
      if (distance < CIRCLE_RADIUS) {
        return ball;
      }
    }
    return null;
  };

  // Handle wrong moves
  const handleWrongMove = () => {
    if (showWrongMoveMessage) return;

    setShowWrongMoveMessage(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      resetGame();
      setShowWrongMoveMessage(false);
      if (onWrongMove) {
        onWrongMove();
      } else {
        navigation.navigate('LogicGames');
      }
      timeoutRef.current = null;
    }, 2000);
  };

  // Check if a move is valid
  const checkValidMove = (newLine) => {
    for (const existingLine of lines) {
      if (doColorsIntersect(existingLine, newLine)) {
        return false;
      }
    }
    
    if (isBallIntersected(newLine, balls)) {
      return false;
    }
    
    return true;
  };

  // Initialize game
  useEffect(() => {
    resetGame();

    // Handle Android back button
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        confirmExit();
        return true;
      }
    );

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      backHandler.remove();
    };
  }, []);

  const confirmExit = () => {
    Alert.alert(
      'Exit Game',
      'Are you sure you want to exit the game?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => {
            resetGame();
            navigation.navigate('Home');
          },
        },
      ],
      { cancelable: false }
    );
  };

  // Pan responder for touch handling
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,

    onPanResponderGrant: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;

      // Check if a line is tapped
      const tappedLineIndex = lines.findIndex((line) =>
        isPointOnLine({ x: locationX, y: locationY }, line)
      );

      // If a line is tapped and it's not a default line, remove it
      if (tappedLineIndex !== -1) {
        const tappedLine = lines[tappedLineIndex];
        if (!defaultLines.some(line => line.id === tappedLine.id)) {
          setLines((prevLines) => prevLines.filter((_, index) => index !== tappedLineIndex));
        }
        return;
      }

      // Check if a ball is touched
      const ball = getTouchedBall(locationX, locationY);
      if (ball) {
        setCurrentColor(ball.color);
        setCurrentPoints([{ x: locationX, y: locationY }]);
        setDragging(true);
      }
    },
    
    onPanResponderMove: (evt) => {
      if (dragging) {
        const { locationX, locationY } = evt.nativeEvent;
        setCurrentPoints((prevPoints) => [
          ...prevPoints,
          { x: locationX, y: locationY },
        ]);
      }
    },
    
    onPanResponderRelease: (evt) => {
      if (!dragging) return;
      
      const { locationX, locationY } = evt.nativeEvent;
      const endBall = getTouchedBall(locationX, locationY);
      const newPoints = [...currentPoints, { x: locationX, y: locationY }];

      // Reset dragging state immediately
      setDragging(false);
      setCurrentPoints([]);
      setCurrentColor(null);

      // First validation: Must end on a ball of the same color
      if (!endBall || endBall.color !== currentColor) {
        handleWrongMove();
        return;
      }

      // Second validation: Check for intersections
      const newLine = {
        points: newPoints,
        color: currentColor
      };

      if (!checkValidMove(newLine)) {
        handleWrongMove();
        return;
      }

      // If all validations pass, add the new line
      const finalizedLine = {
        id: `line-${Date.now()}`,
        points: newPoints,
        color: currentColor
      };
      
      setLines((prevLines) => [...prevLines, finalizedLine]);
      
      // Check for level completion
      if (checkCompletion([...lines, finalizedLine], balls)) {
        setShowSuccessMessage(true);
        setTimeout(() => {
          resetGame();
          setShowSuccessMessage(false);
          navigation.navigate('ConnectDotsThree');
        }, 2000);
      }
    }
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View {...panResponder.panHandlers} style={styles.container}>
        <Svg height={height} width={width} style={styles.svgContainer}>
          {balls.map((ball, index) => (
            <Circle
              key={`ball-${index}`}
              cx={ball.position.x}
              cy={ball.position.y}
              r={CIRCLE_RADIUS}
              fill={ball.color}
            />
          ))}
          {lines.map((line, index) => (
            <Path
              key={`line-${index}`}
              d={getPathD(line.points)}
              stroke={line.color}
              strokeWidth={4}
              fill="none"
            />
          ))}
          {dragging && (
            <Path
              key="current-line"
              d={getPathD(currentPoints)}
              stroke={currentColor}
              strokeWidth={4}
              fill="none"
            />
          )}
        </Svg>

        {showSuccessMessage && (
          <View style={styles.messageOverlay}>
            <Text style={[styles.messageText, styles.successMessage]}>
              Success! All balls connected!
            </Text>
          </View>
        )}
        {showWrongMoveMessage && (
          <View style={styles.messageOverlay}>
            <Text style={[styles.messageText, styles.errorMessage]}>
              Wrong move! Starting a new game...
            </Text>
          </View>
        )}
        <TouchableOpacity 
          style={[
            styles.exitButton,
            {
              bottom: Platform.select({
                ios: isTablet ? 40 : 30,
                android: isTablet ? 35 : 20,
                default: 25
              }),
              padding: Platform.select({
                ios: isTablet ? 15 : 12,
                android: isTablet ? 12 : 10,
                default: 11
              }),
            }
          ]} 
          onPress={confirmExit}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.exitButtonText,
            {
              fontSize: Platform.select({
                ios: isTablet ? 20 : 18,
                android: isTablet ? 18 : 16,
                default: 17
              }),
            }
          ]}>
            Exit
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  svgContainer: {
    flex: 1,
    width: '100%',
  },
  messageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 1000,
  },
  messageText: {
    color: 'white',
    fontSize: Platform.select({
      ios: 24,
      android: 22,
      default: 24
    }),
    fontWeight: 'bold',
    padding: 20,
    textAlign: 'center',
    borderRadius: 10,
    overflow: 'hidden',
  },
  successMessage: {
    backgroundColor: 'rgba(0,255,0,0.8)',
  },
  errorMessage: {
    backgroundColor: 'rgba(255,0,0,0.8)',
  },
  exitButton: {
    position: 'absolute',
    right: 20,
    backgroundColor: 'red',
    borderRadius: 10,
    zIndex: 100,
  },
  exitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ConnectDots;