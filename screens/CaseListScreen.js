import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, FAB } from 'react-native-paper';
import { useIsFocused } from '@react-navigation/native';
import { fetchCases } from '../services/DBLite';

const CaseListScreen = ({ navigation }) => {
  const [cases, setCases] = useState([]);
  const isFocused = useIsFocused();

  const loadCases = async () => {
    try {
      const dbResult = await fetchCases();
      setCases(dbResult);
    } catch (error) {
      console.error('Error loading cases:', error);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadCases();
    }
  }, [isFocused]);

  const renderItem = ({ item }) => (
    <Card style={styles.card} onPress={() => navigation.navigate('CaseDetail', { caseId: item.id, caseTitle: item.title, caseDescription: item.description, caseDate: item.date })}>
      <Card.Content>
        <Title>{item.title}</Title>
        <Paragraph>{item.date}</Paragraph>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={cases}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('AddCase')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 8,
  },
  card: {
    marginVertical: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default CaseListScreen;
