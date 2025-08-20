import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import './firebaseConfig';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProductsScreen from './screens/ProductsScreen';
import CartScreen from './screens/CartScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import OrdersScreen from './screens/OrdersScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import AdminProductFormScreen from './screens/AdminProductFormScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import { isAdminUser } from './config/roles';
import { Button } from 'react-native';
import { useCart } from './context/CartContext';
import { auth } from './firebaseConfig';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return (
    <Stack.Navigator>
      {user ? (
        <>
          <Stack.Screen name="Productos" component={ProductsScreen} options={{ headerRight: () => <Button title="Salir" onPress={() => auth.signOut()} /> }} />
          <Stack.Screen name="Carrito" component={CartScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen name="Pedidos" component={OrdersScreen} />
          <Stack.Screen name="ProductoForm" component={AdminProductFormScreen} options={{ title: 'Producto' }} />
          {isAdminUser(user) && (
            <Stack.Screen name="Admin" component={AdminDashboardScreen} options={{ title: 'Administración' }} />
          )}
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </CartProvider>
    </AuthProvider>
  );
}
