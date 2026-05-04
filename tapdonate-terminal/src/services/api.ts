import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const API_BASE_URL = __DEV__
  ? "http://192.168.1.174:3000/api" // Change to your local network IP
  : "https://api.tapdonate.eu/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach auth token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auth ──
export const login = async (email: string, password: string) => {
  const { data } = await api.post("/auth/login", { email, password });
  await AsyncStorage.setItem("auth_token", data.token);
  return data;
};

export const logout = async () => {
  await AsyncStorage.removeItem("auth_token");
  await AsyncStorage.removeItem("terminal_config");
};

// ── Terminal ──
export const getTerminals = async () => {
  const { data } = await api.get("/terminals");
  return data;
};

export const getTerminal = async (terminalId: string) => {
  const { data } = await api.get(`/terminals/${terminalId}`);
  return data;
};

/**
 * Fetch Stripe connection token from backend.
 * This is called by StripeTerminalProvider's tokenProvider.
 */
export const fetchConnectionToken = async (
  terminalId: string,
): Promise<string> => {
  const { data } = await api.get(`/terminals/${terminalId}/connection-token`);
  return data.secret;
};

// ── Payment ──
export const createPaymentIntent = async (params: {
  amount: number;
  currency: string;
  terminalId: string;
  campaignId: string;
}) => {
  const { data } = await api.post("/payments/create", params);
  return data;
};

export const cancelPayment = async () => {
  const { data } = await api.post("/payments/cancel");
  return data;
};

// ── Campaign ──
export const getCampaigns = async () => {
  const { data } = await api.get("/campaigns");
  return data;
};

export default api;
