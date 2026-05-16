import React from 'react';
import { View } from 'react-native';
import { Button, Appbar, Card, Title } from 'react-native-paper';
import { StyleSheet } from 'react-native';
import i18n from '../services/i18n';

const HomeScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="HelpDr" />
      </Appbar.Header>
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>{i18n.t('remedy_search_title')}</Title>
          </Card.Content>
          <Card.Actions>
            <Button onPress={() => navigation.navigate('QA')}>{i18n.t('open')}</Button>
          </Card.Actions>
        </Card>
        <Card style={styles.card}>
          <Card.Content>
            <Title>{i18n.t('case_management_title')}</Title>
          </Card.Content>
          <Card.Actions>
            <Button onPress={() => navigation.navigate('CaseList')}>{i18n.t('open')}</Button>
          </Card.Actions>
        </Card>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
});

export default HomeScreen;