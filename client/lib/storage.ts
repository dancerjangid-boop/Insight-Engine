import AsyncStorage from "@react-native-async-storage/async-storage";
import { Client, DashboardStats } from "@/types/client";

const CLIENTS_KEY = "@duetrack_clients";
const MESSAGE_KEY = "@duetrack_message";

const DEFAULT_MESSAGE =
  "Hello sir, your dues are remaining. Please pay for future welfare of our work and your responsibility. Thank you.";

export async function getClients(): Promise<Client[]> {
  try {
    const data = await AsyncStorage.getItem(CLIENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting clients:", error);
    return [];
  }
}

export async function saveClients(clients: Client[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  } catch (error) {
    console.error("Error saving clients:", error);
    throw error;
  }
}

export async function addClient(
  client: Omit<Client, "id" | "createdAt" | "updatedAt">
): Promise<Client> {
  const clients = await getClients();
  const newClient: Client = {
    ...client,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  clients.push(newClient);
  await saveClients(clients);
  return newClient;
}

export async function updateClient(
  id: string,
  updates: Partial<Omit<Client, "id" | "createdAt">>
): Promise<Client | null> {
  const clients = await getClients();
  const index = clients.findIndex((c) => c.id === id);
  if (index === -1) return null;

  clients[index] = {
    ...clients[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  await saveClients(clients);
  return clients[index];
}

export async function deleteClient(id: string): Promise<boolean> {
  const clients = await getClients();
  const filtered = clients.filter((c) => c.id !== id);
  if (filtered.length === clients.length) return false;
  await saveClients(filtered);
  return true;
}

export async function getClient(id: string): Promise<Client | null> {
  const clients = await getClients();
  return clients.find((c) => c.id === id) || null;
}

export function calculateDashboardStats(clients: Client[]): DashboardStats {
  let totalDue = 0;
  let totalReceived = 0;
  let dueClientsCount = 0;
  let paidClientsCount = 0;
  let prepaidClientsCount = 0;
  let salaryPendingCount = 0;

  clients.forEach((client) => {
    const remaining = client.totalAmount - client.paidAmount;

    if (client.paymentType === "due") {
      totalDue += remaining;
      dueClientsCount++;
    } else if (client.paymentType === "paid") {
      totalReceived += client.paidAmount;
      paidClientsCount++;
    } else if (client.paymentType === "prepaid") {
      totalReceived += client.paidAmount;
      prepaidClientsCount++;
    }

    if (client.isSalary && client.salaryStatus === "pending") {
      salaryPendingCount++;
    }
  });

  return {
    totalDue,
    totalReceived,
    dueClientsCount,
    paidClientsCount,
    prepaidClientsCount,
    salaryPendingCount,
  };
}

export async function getReminderMessage(): Promise<string> {
  try {
    const message = await AsyncStorage.getItem(MESSAGE_KEY);
    return message || DEFAULT_MESSAGE;
  } catch (error) {
    return DEFAULT_MESSAGE;
  }
}

export async function saveReminderMessage(message: string): Promise<void> {
  try {
    await AsyncStorage.setItem(MESSAGE_KEY, message);
  } catch (error) {
    console.error("Error saving message:", error);
    throw error;
  }
}

export function getDueClients(clients: Client[]): Client[] {
  return clients.filter(
    (c) => c.paymentType === "due" && c.totalAmount - c.paidAmount > 0
  );
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
