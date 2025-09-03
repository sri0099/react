import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Button, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Video from 'react-native-video';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SketchCanvas } from '@terrylinla/react-native-sketch-canvas';

const Stack = createStackNavigator();

// --- Video Player Screen ---
function VideoScreen({ navigation }) {
  const videoRef = useRef(null);
  const [comments, setComments] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [input, setInput] = useState('');

  useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    const saved = await AsyncStorage.getItem('comments');
    if (saved) setComments(JSON.parse(saved));
  };

  const saveComments = async (newComments) => {
    await AsyncStorage.setItem('comments', JSON.stringify(newComments));
  };

  const addComment = () => {
    if (input.trim()) {
      const newComments = [...comments, { time: currentTime.toFixed(1), text: input }];
      setComments(newComments);
      saveComments(newComments);
      setInput('');
    }
  };

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Video
        ref={videoRef}
        source={{ uri: 'https://www.w3schools.com/html/mov_bbb.mp4' }}
        style={{ width: '100%', height: 200, backgroundColor: 'black' }}
        controls
        onProgress={({ currentTime }) => setCurrentTime(currentTime)}
      />

      <Text>Timestamp: {currentTime.toFixed(1)}s</Text>
      <TextInput
        style={styles.input}
        placeholder="Add a comment"
        value={input}
        onChangeText={setInput}
      />
      <Button title="Add Comment" onPress={addComment} />

      <FlatList
        data={comments}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <Text style={styles.comment}>[{item.time}s] {item.text}</Text>
        )}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Draw')}
      >
        <Text style={{ color: 'white' }}>Go to Drawing</Text>
      </TouchableOpacity>
    </View>
  );
}

// --- Drawing Screen ---
function DrawingScreen() {
  return (
    <View style={{ flex: 1 }}>
      <SketchCanvas
        style={{ flex: 1 }}
        strokeColor={'red'}
        strokeWidth={5}
        localSourceImage={null}
      />
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Video" component={VideoScreen} />
        <Stack.Screen name="Draw" component={DrawingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    marginVertical: 5,
    padding: 5,
  },
  comment: {
    padding: 5,
    borderBottomWidth: 1,
    borderColor: '#eee'
  },
  button: {
    backgroundColor: 'blue',
    padding: 10,
    alignItems: 'center',
    marginTop: 10,
  }
});
