import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { Searchbar, Card, Title, Paragraph, ActivityIndicator } from 'react-native-paper';
import { searchData, loadData } from '../services/QAService';

const QAScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load data when component mounts
  useEffect(() => {
    const initializeData = async () => {
      try {
        setIsLoading(true);
        await loadData();
        setIsDataLoaded(true);
        console.log('Data initialization complete');
      } catch (error) {
        console.error('Failed to load data:', error);
        setIsDataLoaded(true); // Still allow search with fallback data
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, []);

  const onChangeSearch = useCallback((query) => {
    setSearchQuery(query);
    
    if (!isDataLoaded) {
      console.log('Data not loaded yet, skipping search');
      return;
    }
    
    if (query.length > 0) {
      console.log('Searching for:', query);
      const searchResults = searchData(query);
      console.log('Search results:', searchResults.length, 'items');
      setResults(searchResults);
    } else {
      setResults([]);
    }
  }, [isDataLoaded]);

  // Memoized render function for better performance
  const renderItem = useCallback(({ item }) => {
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Title numberOfLines={2}>{item.rubric || 'No title'}</Title>
          <Paragraph style={styles.count}>Count: {item.count || 'N/A'}</Paragraph>
          <Paragraph numberOfLines={3} ellipsizeMode="tail" style={styles.remedies}>
            Remedies: {item.remedies || 'No remedies listed'}
          </Paragraph>
        </Card.Content>
      </Card>
    );
  }, []);

  // Memoized key extractor
  const keyExtractor = useCallback((item, index) => {
    return item.rubric ? `${item.rubric}-${index}` : index.toString();
  }, []);

  // Show loading screen while data is being loaded
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading remedy database...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search remedies or symptoms"
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchbar}
        inputStyle={styles.searchInput}
        disabled={!isDataLoaded}
      />
      
      {/* Debug info */}
      <View style={styles.debugContainer}>
        <Text style={styles.debugText}>
          Data loaded: {isDataLoaded ? 'Yes' : 'No'} | Query: "{searchQuery}" | Results: {results.length}
        </Text>
      </View>

      {results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      ) : searchQuery.length > 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No remedies found for "{searchQuery}"</Text>
          <Text style={styles.emptySubtext}>Try searching for: cough, headache, stomach, fever</Text>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Start typing to search for remedies</Text>
          <Text style={styles.emptySubtext}>Database contains 74,000+ homeopathic remedy entries</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  searchbar: {
    margin: 8,
  },
  searchInput: {
    fontSize: 16,
  },
  debugContainer: {
    backgroundColor: '#f0f0f0',
    padding: 8,
    marginHorizontal: 8,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
  },
  list: {
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  card: {
    marginVertical: 4,
    elevation: 2,
  },
  count: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  remedies: {
    fontSize: 14,
    lineHeight: 18,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default QAScreen;
