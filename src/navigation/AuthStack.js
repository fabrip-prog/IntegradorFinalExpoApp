import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LegalScreen from '../screens/LegalScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import { theme } from '../theme';

const Stack = createNativeStackNavigator();

// Pantallas públicas: solo se ven sin sesión iniciada
export default function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Registro" component={RegisterScreen} />
      <Stack.Screen
        name="Legal"
        component={LegalScreen}
        options={{
          headerShown: true,
          title: '',
          headerStyle: { backgroundColor: theme.colors.background },
          headerShadowVisible: false,
          headerTintColor: theme.colors.text,
          animation: 'slide_from_right',
        }}
      />
    </Stack.Navigator>
  );
}
