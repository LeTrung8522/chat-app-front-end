// Reference: javascript_auth_all_persistance blueprint
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { VStack } from "@/components/ui/vstack";
import { FormControl } from "@/components/ui/form-control";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import React from "react";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icon";
import { View } from "react-native";

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const handleState = () => {
    setShowPassword((showState) => {
      return !showState;
    });
  };
  const handleRegister = () => {
    router.replace("/register");
  };
  const handleLogin = () => {
    loginMutation.mutate({ phone: loginPhone, password: loginPassword });
  };
  return (
    <View className="flex-1 justify-center">
      <Card className="p-5 rounded-lg m-3 justify-center">
        <Heading size="md" className="mb-4">
          Sign in to your account
        </Heading>
        <VStack>
          <FormControl className="p-4 border border-outline-200 rounded-lg w-full">
            <VStack className="gap-4">
              <VStack space="xs">
                <Text className="text-typography-500">Phone number</Text>
                <Input>
                  <InputField
                    value={loginPhone}
                    onChangeText={setLoginPhone}
                    type="text"
                  />
                </Input>
              </VStack>
              <VStack space="xs">
                <Text className="text-typography-500">Password</Text>
                <Input>
                  <InputField
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                    type={showPassword ? "text" : "password"}
                  />
                  <InputSlot className="pr-3" onPress={handleState}>
                    <InputIcon as={showPassword ? EyeIcon : EyeOffIcon} />
                  </InputSlot>
                </Input>
              </VStack>
              <VStack className="gap-4">
                <FormControl>
                  <Button
                    className="w-full"
                    onPress={handleLogin}
                    action="primary"
                  >
                    <ButtonText>Sign in</ButtonText>
                  </Button>
                </FormControl>
                <FormControl>
                  <Button
                    className="w-full"
                    onPress={handleRegister}
                    variant="outline"
                    action="secondary"
                  >
                    <ButtonText>Register</ButtonText>
                  </Button>
                </FormControl>
              </VStack>
            </VStack>
          </FormControl>
        </VStack>
      </Card>
    </View>
  );
}
