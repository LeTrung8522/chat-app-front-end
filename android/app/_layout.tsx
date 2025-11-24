import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import "@/global.css";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toast } from "@/components/ui/toast";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <GluestackUIProvider mode="light">
          <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
          >
            <RootNavigator />
            <Toast />
            <StatusBar style="auto" />
          </ThemeProvider>
        </GluestackUIProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RootNavigator() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  return (
    <Stack>
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: true,
            title: "Mini Zalo",
            headerTitleAlign: "center",
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="modal"
          options={{ presentation: "modal", title: "Modal" }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="friend-requests"
          options={{
            headerShown: true,
            headerBackVisible: true,
            title: "Friend Requests",
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="chat/[id]"
          options={{
            headerShown: true,
            headerBackVisible: true,
            headerTitle: "",
            animation: "slide_from_right",
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen
          name="user-profile"
          options={{
            headerShown: true,
            headerBackVisible: true,
            headerTitle: "",
          }}
        />
      </Stack.Protected>

      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
    </Stack>
  );
}
