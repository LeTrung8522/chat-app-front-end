import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { User as SelectUser } from "../../shared/schema";
import { getQueryFn, apiRequest, queryClient } from "../lib/queryClient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useToast } from "@/components/ui/toast";
import React from "react";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { ToastAndroid } from "react-native";

type AuthContextType = {
  user: SelectUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<SelectUser, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SelectUser, Error, RegisterData>;
};

type LoginData = {
  phone: string;
  password: string;
};

type RegisterData = {
  phone: string;
  password: string;
  name: string;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [toastId, setToastId] = React.useState(0);
  const router = useRouter();
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<SelectUser | undefined, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  useEffect(() => {
    const handleSuccess = async () => {
      if (user) {
        await AsyncStorage.setItem("user", JSON.stringify(user)); // Lưu trạng thái vào AsyncStorage
      }
    };
    handleSuccess();
  }, [user]);

  useEffect(() => {
    const handleError = async () => {
      if (error) {
        await AsyncStorage.removeItem("user"); // Xóa trạng thái nếu có lỗi
      }
    };
    handleError();
  }, [error]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      const user = await res.json();
      await AsyncStorage.setItem("user", JSON.stringify(user)); // Lưu trạng thái vào AsyncStorage
      return user;
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
      router.replace("/(tabs)");
      ToastAndroid.show(
        "Welcome back! Logged in as " + user.name,
        ToastAndroid.SHORT
      );
    },
    onError: (error: Error) => {
      ToastAndroid.show("Login failed", ToastAndroid.SHORT);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterData) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      const user = await res.json();
      await AsyncStorage.setItem("user", JSON.stringify(user)); // Lưu trạng thái vào AsyncStorage
      return user;
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData(["/api/user"], user);
      router.replace("/(tabs)");
      ToastAndroid.show(
        "Account created! Welcome to Zalo, " + user.name,
        ToastAndroid.SHORT
      );
    },
    onError: (error: Error) => {
      ToastAndroid.show("Registration failed!", ToastAndroid.SHORT);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout", {});
      await AsyncStorage.removeItem("user"); // Xóa trạng thái đăng nhập
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      router.replace("/login");
      ToastAndroid.show("Logged out! See you soon!", ToastAndroid.SHORT);
    },
    onError: (error: Error) => {
      ToastAndroid.show("Logged failer! " + error.message, ToastAndroid.SHORT);
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
