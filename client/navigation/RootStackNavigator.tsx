import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import AddClientScreen from "@/screens/AddClientScreen";
import EditClientScreen from "@/screens/EditClientScreen";
import EditMessageScreen from "@/screens/EditMessageScreen";
import SelectClientsScreen from "@/screens/SelectClientsScreen";
import ReminderConfirmScreen from "@/screens/ReminderConfirmScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  AddClient: undefined;
  EditClient: { clientId: string };
  EditMessage: undefined;
  SelectClients: undefined;
  ReminderConfirm: { clientIds: string[] };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddClient"
        component={AddClientScreen}
        options={{
          presentation: "modal",
          headerTitle: "Add Client",
        }}
      />
      <Stack.Screen
        name="EditClient"
        component={EditClientScreen}
        options={{
          presentation: "modal",
          headerTitle: "Edit Client",
        }}
      />
      <Stack.Screen
        name="EditMessage"
        component={EditMessageScreen}
        options={{
          presentation: "modal",
          headerTitle: "Edit Message",
        }}
      />
      <Stack.Screen
        name="SelectClients"
        component={SelectClientsScreen}
        options={{
          presentation: "modal",
          headerTitle: "Select Clients",
        }}
      />
      <Stack.Screen
        name="ReminderConfirm"
        component={ReminderConfirmScreen}
        options={{
          presentation: "modal",
          headerTitle: "Confirm",
        }}
      />
    </Stack.Navigator>
  );
}
