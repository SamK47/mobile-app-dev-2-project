import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
  Appbar,
} from 'react-native-paper';

export default function HomeScreen({ navigation }) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuote = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('https://zenquotes.io/api/random'); // Limited requests, and thanks to https://zenquotes.io/ for the free api!
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.q) {
        setQuote(`"${data[0].q}" — ${data[0].a || 'Unknown'}`);
      } else {
        setQuote('Stay motivated and keep coding!');
      }
    } catch (e) {
      console.log('Fetch error:', e);
      setError('Could not load quote. Check your internet connection.');
      setQuote('Stay motivated and keep coding!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Notes & Todos" />
      </Appbar.Header>

      <Card style={styles.card}>
        <Card.Title title="Daily Quote" />
        <Card.Content>
          {loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Text>{error}</Text>
          ) : (
            <Text>{quote || 'Welcome!'}</Text>
          )}
        </Card.Content>
        <Card.Actions>
          <Button onPress={fetchQuote}>Refresh</Button>
        </Card.Actions>
      </Card>

      <View style={styles.row}>
        <Button mode="contained" onPress={() => navigation.navigate('Todos')}>
          Open Todos
        </Button>
        <Button mode="outlined" onPress={() => navigation.navigate('Settings')}>
          Settings
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { marginTop: 12 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
});
