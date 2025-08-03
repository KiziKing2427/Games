import React, { useState, useEffect, useRef } from 'react';
import { View, Dimensions, StyleSheet, Text, PanResponder, BackHandler,TouchableOpacity, Alert } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');
const CIRCLE_RADIUS = 30;
const OUTER_CIRCLE_RADIUS = width / 3;
const CENTER_X = width / 2;
const CENTER_Y = height / 2;

const BALL_POSITION_OFFSETS = [
  { color: 'blue', offset: { x: -2, y: -265} }, // blue on the right
  { color: 'red', offset: { x: -210, y: 80 } }, // red down
  { color: 'blue', offset: { x: 6, y: -100 } }, // blue down
  { color: 'red', offset: { x: 90, y: -240 } }, // red up
  { color: 'purple', offset: { x: 30, y: -230 } }, // purple up
  { color: 'purple', offset: { x: 210, y: 250 } }, // purple down
  { color: 'green', offset: { x: 125, y: 40 } }, // green right
  { color: 'green', offset: { x: -210, y: 5 } }, // green left
];

const defaultLines = [
    {
      id: 'default1',
      points: [
        { x: CENTER_X - 162, y: CENTER_Y + 200 },
        { x: CENTER_X + 162, y: CENTER_Y + 200 },
      ],
      color: 'black',
    },
    {
      id: 'default2',
      points: [
        { x: CENTER_X - 162, y: CENTER_Y - 300 },
        { x: CENTER_X + 162, y: CENTER_Y - 300 },
      ],
      color: 'black',
    },

    {
      id: 'default3',
      points: [
        { x: CENTER_X + 160, y: CENTER_Y - 302 },
        { x: CENTER_X + 160, y: CENTER_Y + 202 },
      ],
      color: 'black',
    },
    {
      id: 'default4',
      points: [
        { x: CENTER_X - 160, y: CENTER_Y - 302 },
        { x: CENTER_X - 160, y: CENTER_Y + 202 },
      ],
      color: 'black',
    },
    
  ];


const ConnectDotsThree = ({ onWrongMove }) => {
  const [lines, setLines] = useState([]);
  const [currentPoints, setCurrentPoints] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [currentColor, setCurrentColor] = useState(null);
  const [showWrongMoveMessage, setShowWrongMoveMessage] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false); // NEW STATE
  const timeoutRef = useRef(null);
  const navigation = useNavigation();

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
    const tolerance = 10;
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
  resetGame(); // Reset before navigating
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
  resetGame(); // Reset when component mounts

  // Cleanup function to reset when component unmounts
  return () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    resetGame();
  };
}, []);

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
    resetGame(); // Reset before navigating
    setShowSuccessMessage(false);
    navigation.navigate('ConnectDotsFour');
  }, 2000);
}
    }
  });

  useEffect(() => {
  resetGame();

  // Handle Android back button
  const backHandler = BackHandler.addEventListener(
    'hardwareBackPress',
    () => {
      confirmExit();
      return true; // Prevent default back behavior
    }
  );

  return () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    resetGame();
    backHandler.remove(); // Clean up the back handler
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
          navigation.navigate('Home'); // or navigation.navigate('Home') depending on your navigation structure
        },
      },
    ],
    { cancelable: false }
  );
};

  return (
    <View {...panResponder.panHandlers} style={styles.container}>
      <Svg height={height} width={width}>
        {balls.map((ball, index) => (
          <Circle
            key={index}
            cx={ball.position.x}
            cy={ball.position.y}
            r={CIRCLE_RADIUS}
            fill={ball.color}
          />
        ))}
        {lines.map((line, index) => (
          <Path
            key={index}
            d={getPathD(line.points)}
            stroke={line.color}
            strokeWidth={4}
            fill="none"
          />
        ))}
        {dragging && (
          <Path
            d={getPathD(currentPoints)}
            stroke={currentColor}
            strokeWidth={4}
            fill="none"
          />
        )}
      </Svg>

      {showSuccessMessage && (
        <View style={[styles.messageOverlay, {backgroundColor: 'rgba(0,0,0,0.6)'}]}>
          <Text style={[styles.messageText, {backgroundColor: 'rgba(0,255,0,0.8)'}]}>
            Success! All balls connected!
          </Text>
        </View>
      )}
      {showWrongMoveMessage && (
      <View style={[styles.messageOverlay, {backgroundColor: 'rgba(0,0,0,0.6)'}]}>
        <Text style={styles.messageText}>
          Wrong move! Starting a new game...
        </Text>
      </View>
    )}
     <TouchableOpacity 
      style={styles.exitButton} 
      onPress={confirmExit}
    >
      <Text style={styles.exitButtonText}>Exit</Text>
    </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  messageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  messageText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    backgroundColor: 'rgba(255,0,0,0.8)',
    borderRadius: 10,
  },
    exitButton: {
    position: 'absolute',
    top: 600,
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
});

export default ConnectDotsThree;