import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import ReadersScreen from "./src/screens/ReadersScreen";
import LoanEventsScreen from "./src/screens/LoanEventsScreen";

import type { RootStackParamList } from "./src/types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Login" }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Menú" }} />
        <Stack.Screen name="Readers" component={ReadersScreen} options={{ title: "Lectores" }} />
        <Stack.Screen name="LoanEvents" component={LoanEventsScreen} options={{ title: "Eventos de Préstamo" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}