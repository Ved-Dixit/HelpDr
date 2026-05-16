import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Title, Paragraph } from 'react-native-paper';

const CaseDetailScreen = ({ route }) => {
  const { caseTitle, caseDescription, caseDate } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Title style={styles.title}>{caseTitle}</Title>
      <Paragraph style={styles.date}>{caseDate}</Paragraph>
      <Paragraph style={styles.description}>{caseDescription}</Paragraph>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
});

export default CaseDetailScreen;
