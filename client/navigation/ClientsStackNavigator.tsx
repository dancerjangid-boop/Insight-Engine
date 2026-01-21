import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { HeaderButton } from "@react-navigation/elements";

import ClientsScreen from "@/screens/ClientsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

export type ClientsStackParamList = {
  Clients: undefined;
};

const Stack = createNativeStackNavigator<ClientsStackParamList>();

export default function ClientsStackNavigator() {
  const screenOptions = useScreenOptions();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Clients"
        component={ClientsScreen}
        options={{
          headerTitle: "Clients",
          headerRight: () => (
            <HeaderButton
              onPress={() => navigation.navigate("AddClient")}
              pressColor="transparent"
              pressOpacity={0.7}
            >
              <Feather name="plus" size={24} color={theme.primary} />
            </HeaderButton>
          ),
        }}
      />
    </Stack.Navigator>
  );
}
