import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icono from '../components/Icono';
import { useAuth } from '../context/AuthContext';
import AdminScreen from '../screens/AdminScreen';
import CalendarioScreen from '../screens/CalendarioScreen';
import HomeScreen from '../screens/HomeScreen';
import FiestaListScreen from '../screens/FiestaListScreen';
import MisPlanesScreen from '../screens/MisPlanesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MapaScreen from '../screens/MapaScreen';
import FiestaFormScreen from '../screens/FiestaFormScreen';
import FiestaDetailScreen from '../screens/FiestaDetailScreen';
import BloqueadosScreen from '../screens/BloqueadosScreen';
import EliminarCuentaScreen from '../screens/EliminarCuentaScreen';
import LegalScreen from '../screens/LegalScreen';
import { escucharCantidadReportes } from '../services/reporteService';
import { escucharSolicitudesPendientes } from '../services/usuarioService';
import { theme } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Íconos de cada pestaña: [inactivo, activo]
const ICONOS = {
  Calendario: ['calendar-outline', 'calendar'],
  'Mis planes': ['bookmark-outline', 'bookmark'],
  'Mis fiestas': ['add-circle-outline', 'add-circle'],
  Mapa: ['map-outline', 'map'],
  Perfil: ['person-circle-outline', 'person-circle'],
};

const HEADER = {
  headerStyle: { backgroundColor: theme.colors.background },
  headerShadowVisible: false,
  headerTintColor: theme.colors.text,
  headerTitleStyle: { fontFamily: theme.fonts.bold, fontSize: 18 },
};

// Solo para el admin: cuántas cosas tiene para revisar (solicitudes + reportes), en vivo
function usePendientesAdmin(esAdmin) {
  const [solicitudes, setSolicitudes] = useState(0);
  const [reportes, setReportes] = useState(0);

  useEffect(() => {
    if (!esAdmin) return undefined;
    const dejarSolicitudes = escucharSolicitudesPendientes(setSolicitudes);
    const dejarReportes = escucharCantidadReportes(setReportes);
    return () => {
      dejarSolicitudes();
      dejarReportes();
    };
  }, [esAdmin]);

  return esAdmin ? solicitudes + reportes : 0;
}

// Las pestañas cambian según el rol (máximo 5 para que entren bien):
// asistente: Calendario, Mis planes, Mapa y Perfil
// productor: además Mis fiestas (con acceso a su panel)
// admin: el panel de Admin se abre desde el Perfil, que muestra un contador
function TabNavigator({ pendientesAdmin }) {
  const { puedePublicar } = useAuth();

  return (
    <Tab.Navigator
      initialRouteName="Calendario"
      screenOptions={({ route }) => ({
        ...HEADER,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.border,
          height: 68,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: theme.colors.text,
        tabBarInactiveTintColor: theme.colors.secondary,
        tabBarLabelStyle: { fontFamily: theme.fonts.semibold, fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: theme.colors.error, color: theme.colors.onAccent, fontSize: 11, fontFamily: theme.fonts.bold },
        tabBarIcon: ({ focused }) => {
          const [inactivo, activo] = ICONOS[route.name] || ['ellipse-outline', 'ellipse'];
          return (
            <View style={[estilos.pastilla, focused && estilos.pastillaActiva]}>
              <Icono nombre={focused ? activo : inactivo} tamano={22} color={focused ? theme.colors.accent : theme.colors.secondary} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Calendario" component={CalendarioScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Mis planes" component={MisPlanesScreen} />
      {puedePublicar ? <Tab.Screen name="Mis fiestas" component={FiestaListScreen} /> : null}
      <Tab.Screen name="Mapa" component={MapaScreen} />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{ tabBarBadge: pendientesAdmin > 0 ? pendientesAdmin : undefined }}
      />
    </Tab.Navigator>
  );
}

export default function AppStack() {
  const { puedePublicar, esAdmin } = useAuth();
  const pendientesAdmin = usePendientesAdmin(esAdmin);

  return (
    <Stack.Navigator
      screenOptions={{
        ...HEADER,
        contentStyle: { backgroundColor: theme.colors.background },
        headerBackButtonDisplayMode: 'minimal',
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
        {() => <TabNavigator pendientesAdmin={pendientesAdmin} />}
      </Stack.Screen>
      {puedePublicar ? (
        <>
          <Stack.Screen name="FiestaForm" component={FiestaFormScreen} options={{ title: 'Nueva fiesta' }} />
          <Stack.Screen name="Panel" component={HomeScreen} options={{ title: 'Mi panel' }} />
        </>
      ) : null}
      {esAdmin ? (
        <Stack.Screen name="Admin" component={AdminScreen} options={{ title: 'Administración' }} />
      ) : null}
      <Stack.Screen
        name="FiestaDetail"
        component={FiestaDetailScreen}
        options={{ title: '' }}
      />
      <Stack.Screen name="Legal" component={LegalScreen} options={{ title: '' }} />
      <Stack.Screen name="Bloqueados" component={BloqueadosScreen} options={{ title: 'Productores bloqueados' }} />
      <Stack.Screen name="EliminarCuenta" component={EliminarCuentaScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

const estilos = StyleSheet.create({
  // El ícono activo va dentro de una pastilla, como en el diseño
  pastilla: {
    width: 56,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pastillaActiva: {
    backgroundColor: theme.colors.surface3,
  },
});
