import { View } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Input, InputField } from "@/components/ui/input";
import React from "react";
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Box } from "@/components/ui/box";
import { Camera } from "lucide-react-native";

export default function UserProfile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const phone = user?.phone || "";
  const router = useRouter();
  const { logoutMutation } = useAuth();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };
  return (
    <View className="flex-1 gap-4 p-4">
      <Box className="h-full bg-background overflow-auto">
        {/* Cover Photo */}
        <Box className="relative h-48 bg-gradient-to-br from-primary via-primary to-primary/90">
          <Box className="absolute inset-0 flex items-center justify-center bg-black/20">
            <Button
              size="sm"
              className="bg-background/20 hover:bg-background/30 text-primary-foreground backdrop-blur-sm"
              data-testid="button-change-background"
            >
              <Camera color="white" className="w-4 h-4 mr-2" />
            </Button>
          </Box>
        </Box>

        {/* Profile Section */}
        <VStack className="px-6 pb-6">
          <Box className="relative -mt-16 mb-6">
            <Box className="relative inline-block">
              <Avatar className="h-32 w-32 border-4">
                <AvatarImage src={user?.avatarUrl || undefined} />
                <AvatarFallbackText className="text-3xl">
                  {user?.name ? getInitials(user.name) : "U"}
                </AvatarFallbackText>
              </Avatar>
              <Button
                className="absolute bottom-2 right-2 h-8 w-8 rounded-full"
                data-testid="button-change-avatar"
              >
                <Camera color="white" className="w-4 h-4 text-white" />
              </Button>
            </Box>
          </Box>

          <Box className="space-y-6">
            <VStack className="gap-4">
              <VStack className="gap-1">
                <Heading>Personal Information</Heading>
                <Text>Update your profile details</Text>
              </VStack>
              <VStack className="gap-4">
                <Box className="space-y-2">
                  <Text>Full Name</Text>
                  <Input>
                    <InputField
                      value={name}
                      onChangeText={setName}
                      type="text"
                    />
                  </Input>
                </Box>
                <Box className="space-y-2">
                  <Text>Phone Number</Text>
                  <Input isDisabled={true}>
                    <InputField value={phone} type="text" />
                  </Input>
                  <Text className="text-xs text-muted-foreground">
                    Phone number cannot be changed
                  </Text>
                </Box>
                <Button variant="solid" className="w-full">
                  <ButtonText>Save Changes</ButtonText>
                </Button>
              </VStack>
            </VStack>
          </Box>
        </VStack>
      </Box>
    </View>
  );
}
