import { Tabs } from "expo-router";
import React from "react";
import { HapticTab } from "@/components/haptic-tab";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Icon, MessageCircleIcon, PhoneIcon } from "@/components/ui/icon";
import { UserRound } from "lucide-react-native";
import { Users, MessageCircle, Bell } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { Box } from "@/components/ui/box";
import { VStack } from "@/components/ui/vstack";
import { Badge, BadgeText } from "@/components/ui/badge";
export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { data: notifications = [] } = useQuery<
    Array<{ id: string; seen: boolean }>
  >({
    queryKey: ["/api/notifications"],
  });
  const unreadNotificationsCount = notifications.filter((n) => !n.seen).length;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Chat",
          tabBarIcon: ({ color }) => (
            <MessageCircle
              color={color}
              className="text-typography-500 m-2 w-8 h-8"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="friends"
        options={{
          title: "Friends",
          tabBarIcon: ({ color }) => (
            <Users color={color} className="text-typography-500 m-2 w-8 h-8" />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Notifications",
          tabBarIcon: ({ color }) => (
            <Box className="items-center">
              <VStack>
                {unreadNotificationsCount != 0 ? (
                  <Badge
                    className="z-10 self-end h-[22px] w-[22px] bg-red-600 rounded-full -mb-3.5 -mr-3.5"
                    variant="solid"
                  >
                    <BadgeText className="text-white">
                      {unreadNotificationsCount}
                    </BadgeText>
                  </Badge>
                ) : null}

                <Bell color={color} className="m-2 w-8 h-8" />
              </VStack>
            </Box>
          ),
        }}
      />
      <Tabs.Screen
        name="user"
        options={{
          title: "User",
          tabBarIcon: ({ color }) => (
            <UserRound color={color} className="m-2 w-8 h-8" />
          ),
        }}
      />
    </Tabs>
  );
}
