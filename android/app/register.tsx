// Reference: javascript_auth_all_persistance blueprint
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "expo-router";
import { Button, ButtonText } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { VStack } from "@/components/ui/vstack";
import { FormControl } from "@/components/ui/form-control";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import React from "react";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  Icon,
} from "@/components/ui/icon";
import { HStack } from "@/components/ui/hstack";
import { LinkText } from "@/components/ui/link";
import { View } from "react-native";

export default function AuthPage() {
  const { registerMutation } = useAuth();
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const handleState = () => {
    setShowPassword((showState) => {
      return !showState;
    });
  };
  const handleRegister = () => {
    registerMutation.mutate({
      phone: registerPhone,
      password: registerPassword,
      name: registerName,
    });
  };

  return (
    <View className="flex-1 justify-center">
      <Card className="p-5 rounded-lg m-3 justify-center">
        <Heading size="md" className="mb-4">
          Create an account
        </Heading>
        <VStack>
          <FormControl className="p-4 border border-outline-200 rounded-lg w-full">
            <VStack className="gap-4">
              <VStack space="xs">
                <Text className="text-typography-500">Name</Text>
                <Input>
                  <InputField
                    value={registerName}
                    onChangeText={setRegisterName}
                    type="text"
                  />
                </Input>
              </VStack>
              <VStack space="xs">
                <Text className="text-typography-500">Phone number</Text>
                <Input>
                  <InputField
                    value={registerPhone}
                    onChangeText={setRegisterPhone}
                    type="text"
                  />
                </Input>
              </VStack>
              <VStack space="xs">
                <Text className="text-typography-500">Password</Text>
                <Input>
                  <InputField
                    value={registerPassword}
                    onChangeText={setRegisterPassword}
                    type={showPassword ? "text" : "password"}
                  />
                  <InputSlot className="pr-3" onPress={handleState}>
                    <InputIcon as={showPassword ? EyeIcon : EyeOffIcon} />
                  </InputSlot>
                </Input>
              </VStack>
              <FormControl>
                <Button onPress={handleRegister} action="primary">
                  <ButtonText>Register</ButtonText>
                </Button>
              </FormControl>
              <HStack className="items-center">
                <Text>Already have an account? </Text>
                <Link href="/login">
                  <LinkText
                    size="sm"
                    className="font-semibold text-info-600 no-underline"
                  >
                    Sign in
                  </LinkText>
                  <Icon
                    as={ArrowRightIcon}
                    size="sm"
                    className="text-info-600 mt-0.5 ml-0.5"
                  />
                </Link>
              </HStack>
            </VStack>
          </FormControl>
        </VStack>
      </Card>
    </View>
  );
}
