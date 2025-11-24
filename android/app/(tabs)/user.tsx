import { View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { Button, ButtonText } from "@/components/ui/button";
import React from "react";
import { VStack } from "@/components/ui/vstack";

export default function TabUser() {
  const router = useRouter();
  const { logoutMutation } = useAuth();
  const handleLogOut = () => {
    logoutMutation.mutate();
  };
  const navigateToUserProfile = () => {
    router.push("/user-profile");
  };
  return (
    <View className="flex-1 gap-4 p-4">
      <VStack className="gap-4">
        <Button
          onPress={navigateToUserProfile}
          variant="outline"
          className="w-full h-12"
        >
          <ButtonText>User Profile</ButtonText>
        </Button>
        <Button
          variant="outline"
          className="w-full h-12"
          onPress={handleLogOut}
        >
          <ButtonText>Log out</ButtonText>
        </Button>
      </VStack>
    </View>
  );
}
