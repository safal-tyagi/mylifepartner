import { useEffect } from 'react'
import { router } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { View, Text, StyleSheet } from 'react-native'

export default function Index() {
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading) {
      if (user) {
        // User is authenticated, go to main app
        router.replace('/(tabs)/discover')
      } else {
        // User is not authenticated, go to welcome/login
        router.replace('/(auth)/welcome')
      }
    }
  }, [user, loading])

  // Show loading screen while checking auth state
  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  // This should not render if useEffect is working properly
  return (
    <View style={styles.container}>
      <Text style={styles.loadingText}>Redirecting...</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
})
