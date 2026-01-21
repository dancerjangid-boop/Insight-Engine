import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Alert,
  Switch,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Client, PaymentType, SalaryStatus } from "@/types/client";
import { getClient, updateClient, deleteClient, formatCurrency } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const paymentTypes: { key: PaymentType; label: string }[] = [
  { key: "due", label: "Due" },
  { key: "paid", label: "Paid" },
  { key: "prepaid", label: "Prepaid" },
];

export default function EditClientScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "EditClient">>();
  const { clientId } = route.params;

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("due");
  const [isSalary, setIsSalary] = useState(false);
  const [salaryStatus, setSalaryStatus] = useState<SalaryStatus>("none");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadClient();
  }, [clientId]);

  const loadClient = async () => {
    try {
      const client = await getClient(clientId);
      if (client) {
        setName(client.name);
        setPhone(client.phone);
        setWhatsapp(client.whatsapp);
        setTotalAmount(client.totalAmount.toString());
        setPaidAmount(client.paidAmount.toString());
        setPaymentType(client.paymentType);
        setIsSalary(client.isSalary);
        setSalaryStatus(client.salaryStatus);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load client");
    } finally {
      setLoading(false);
    }
  };

  const total = parseFloat(totalAmount) || 0;
  const paid = parseFloat(paidAmount) || 0;
  const remaining = total - paid;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter client name");
      return;
    }
    if (!phone.trim()) {
      Alert.alert("Error", "Please enter phone number");
      return;
    }

    setSaving(true);
    try {
      await updateClient(clientId, {
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        totalAmount: total,
        paidAmount: paid,
        paymentType,
        isSalary,
        salaryStatus: isSalary ? salaryStatus : "none",
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update client");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Client",
      `Are you sure you want to delete ${name}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteClient(clientId);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", "Failed to delete client");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText>Loading...</ThemedText>
      </View>
    );
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Client Name *
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.surface, color: theme.text },
          ]}
          placeholder="Enter client name"
          placeholderTextColor={theme.textSecondary}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
      </View>

      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Phone Number *
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.surface, color: theme.text },
          ]}
          placeholder="Enter phone number"
          placeholderTextColor={theme.textSecondary}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          WhatsApp Number (optional)
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.surface, color: theme.text },
          ]}
          placeholder="Same as phone if empty"
          placeholderTextColor={theme.textSecondary}
          value={whatsapp}
          onChangeText={setWhatsapp}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.section, { flex: 1 }]}>
          <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
            Total Amount
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: theme.surface, color: theme.text },
            ]}
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            value={totalAmount}
            onChangeText={setTotalAmount}
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.section, { flex: 1 }]}>
          <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
            Paid Amount
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: theme.surface, color: theme.text },
            ]}
            placeholder="0"
            placeholderTextColor={theme.textSecondary}
            value={paidAmount}
            onChangeText={setPaidAmount}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={[styles.remainingCard, { backgroundColor: theme.surface }]}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Remaining Dues
        </ThemedText>
        <ThemedText
          type="h3"
          style={{ color: remaining > 0 ? theme.statusDue : theme.statusPaid }}
        >
          {formatCurrency(remaining)}
        </ThemedText>
      </View>

      <View style={styles.section}>
        <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
          Payment Status
        </ThemedText>
        <View style={styles.segmentedControl}>
          {paymentTypes.map((type) => (
            <Pressable
              key={type.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPaymentType(type.key);
              }}
              style={[
                styles.segment,
                {
                  backgroundColor:
                    paymentType === type.key ? theme.primary : theme.surface,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentText,
                  { color: paymentType === type.key ? "#FFFFFF" : theme.text },
                ]}
              >
                {type.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.toggleRow, { backgroundColor: theme.surface }]}>
        <View style={styles.toggleContent}>
          <Feather name="briefcase" size={20} color={theme.primary} />
          <View style={styles.toggleText}>
            <ThemedText style={{ fontWeight: "500" }}>Salary Entry</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Mark this as a staff salary
            </ThemedText>
          </View>
        </View>
        <Switch
          value={isSalary}
          onValueChange={(value) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsSalary(value);
            if (value && salaryStatus === "none") {
              setSalaryStatus("pending");
            }
          }}
          trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
      </View>

      {isSalary ? (
        <View style={styles.section}>
          <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
            Salary Status
          </ThemedText>
          <View style={styles.segmentedControl}>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSalaryStatus("pending");
              }}
              style={[
                styles.segment,
                {
                  backgroundColor:
                    salaryStatus === "pending" ? theme.statusSalary : theme.surface,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentText,
                  { color: salaryStatus === "pending" ? "#FFFFFF" : theme.text },
                ]}
              >
                Pending
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSalaryStatus("paid");
              }}
              style={[
                styles.segment,
                {
                  backgroundColor:
                    salaryStatus === "paid" ? theme.statusPaid : theme.surface,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.segmentText,
                  { color: salaryStatus === "paid" ? "#FFFFFF" : theme.text },
                ]}
              >
                Paid
              </ThemedText>
            </Pressable>
          </View>
        </View>
      ) : null}

      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={[
          styles.saveButton,
          { backgroundColor: theme.primary, opacity: saving ? 0.6 : 1 },
        ]}
      >
        <ThemedText style={styles.saveButtonText}>
          {saving ? "Saving..." : "Save Changes"}
        </ThemedText>
      </Pressable>

      <Pressable
        onPress={handleDelete}
        style={[styles.deleteButton, { backgroundColor: theme.error + "15" }]}
      >
        <Feather name="trash-2" size={18} color={theme.error} />
        <ThemedText style={[styles.deleteButtonText, { color: theme.error }]}>
          Delete Client
        </ThemedText>
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: "500",
  },
  input: {
    height: 48,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  remainingCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  segmentedControl: {
    flexDirection: "row",
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  segmentText: {
    fontWeight: "500",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  toggleContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  toggleText: {
    gap: 2,
  },
  saveButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  deleteButton: {
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    flexDirection: "row",
    gap: Spacing.sm,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
