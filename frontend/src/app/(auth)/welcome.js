import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Uni-Connect</Text>
      <Text style={styles.subtitle}>Your campus connection starts here.</Text>
      <Link href="/home" replace style={styles.link}>Go to Home</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff', paddingHorizontal: 24 },
  title: { fontSize: 32, fontWeight: '700', color: '#1f2937' },
  subtitle: { marginTop: 8, fontSize: 16, color: '#4b5563' },
  link: { marginTop: 24, fontSize: 16, color: '#E31B23' },
}); 