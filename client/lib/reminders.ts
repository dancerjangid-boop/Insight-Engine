import * as SMS from "expo-sms";
import * as Linking from "expo-linking";
import { Platform } from "react-native";
import { Client } from "@/types/client";

export async function sendSMS(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  const isAvailable = await SMS.isAvailableAsync();
  if (!isAvailable) {
    return false;
  }

  const { result } = await SMS.sendSMSAsync([phoneNumber], message);
  return result === "sent" || result === "unknown";
}

export async function sendWhatsApp(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, "");
    const encodedMessage = encodeURIComponent(message);
    const url = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;

    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      const webUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
      await Linking.openURL(webUrl);
      return true;
    }

    await Linking.openURL(url);
    return true;
  } catch (error) {
    console.error("Error opening WhatsApp:", error);
    return false;
  }
}

export async function sendReminders(
  clients: Client[],
  message: string,
  type: "sms" | "whatsapp" | "both"
): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;

  for (const client of clients) {
    const personalizedMessage = message.replace("{name}", client.name);

    if (type === "sms" || type === "both") {
      const smsResult = await sendSMS(client.phone, personalizedMessage);
      if (smsResult) success++;
      else failed++;
    }

    if (type === "whatsapp" || type === "both") {
      const whatsappResult = await sendWhatsApp(
        client.whatsapp || client.phone,
        personalizedMessage
      );
      if (whatsappResult) success++;
      else failed++;
    }
  }

  return { success, failed };
}

export async function checkSMSAvailability(): Promise<boolean> {
  return await SMS.isAvailableAsync();
}

export async function checkWhatsAppAvailability(): Promise<boolean> {
  try {
    return await Linking.canOpenURL("whatsapp://send");
  } catch {
    return false;
  }
}
