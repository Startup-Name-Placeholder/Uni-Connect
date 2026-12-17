import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button } from '../components';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Uni-Connect</Text>
      <Text style={styles.subtitle}>Your campus connection starts here.</Text>
      <Button
        label="Sign in with university email"
        onPress={() => router.push('/auth/email')}
        style={styles.signInButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1f2937',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    color: '#4b5563',
  },
  signInButton: {
    marginTop: 24,
  },
});
