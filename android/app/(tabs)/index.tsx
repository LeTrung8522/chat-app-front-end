import { Text } from "@/components/ui/text";
import { ChatWithDetails, User } from "../../../shared/schema";
import { usePathname, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Button, ButtonText } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Heading } from "@/components/ui/heading";
import { VStack } from "@/components/ui/vstack";
import { Input, InputField } from "@/components/ui/input";
import { Box } from "@/components/ui/box";
import {
  Checkbox,
  CheckboxGroup,
  CheckboxIcon,
  CheckboxIndicator,
  CheckboxLabel,
} from "@/components/ui/checkbox";
import { HStack } from "@/components/ui/hstack";
import { CheckIcon } from "@/components/ui/icon";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ScrollView, ToastAndroid, View } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";

import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Pressable } from "@/components/ui/pressable";

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [showAlertDialog, setShowAlertDialog] = React.useState(false);
  const handleClose = () => setShowAlertDialog(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const { data: allChats = [], isLoading } = useQuery<ChatWithDetails[]>({
    queryKey: ["/api/chats"],
  });

  // Only show chats that have at least one message
  const chats = allChats.filter((chat) => chat.lastMessage);

  const { data: friends = [] } = useQuery<Array<{ id: string; friend: User }>>({
    queryKey: ["/api/friends"],
    select: (data: any) => data.filter((f: any) => f.status === "accepted"),
  });

  const createGroupChatMutation = useMutation({
    mutationFn: async ({
      name,
      memberIds,
    }: {
      name: string;
      memberIds: string[];
    }) => {
      const res = await apiRequest("POST", "/api/chats", {
        type: "group",
        name,
        memberIds,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      setShowAlertDialog(false);
      setGroupName("");
      setSelectedMembers([]);
      router.push({
        pathname: "/chat/[id]",
        params: { id: data.id },
      });
      ToastAndroid.show(
        "Group created! Your group chat has been created successfully.",
        ToastAndroid.SHORT
      );
    },
    onError: () => {
      ToastAndroid.show("Failed to create group chat!", ToastAndroid.SHORT);
    },
  });

  const handleCreateGroup = () => {
    if (!groupName.trim() || selectedMembers.length === 0) {
      ToastAndroid.show(
        "Please enter a group name and select at least one member.",
        ToastAndroid.SHORT
      );
      return;
    }
    createGroupChatMutation.mutate({
      name: groupName.trim(),
      memberIds: selectedMembers,
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getChatName = (chat: ChatWithDetails) => {
    if (chat.type === "group") {
      return chat.name || "Group Chat";
    }
    const otherMember = chat.members?.find((m) => m.userId !== user?.id);
    return otherMember?.user?.name || "Private Chat";
  };

  const getChatAvatar = (chat: ChatWithDetails) => {
    if (chat.type === "group") {
      return null;
    }
    // For private chats, show the OTHER user's avatar (not current user)
    const otherMember = chat.members?.find((m) => m.userId !== user?.id);
    return otherMember?.user?.avatarUrl;
  };

  return (
    <View className="gap-4 p-4">
      <Button
        variant="outline"
        className="w-full h-12"
        onPress={() => setShowAlertDialog(true)}
      >
        <ButtonText>Create Group</ButtonText>
      </Button>
      <AlertDialog
        className="w-full h-full p-4"
        isOpen={showAlertDialog}
        onClose={handleClose}
        size="lg"
      >
        <AlertDialogBackdrop />
        <AlertDialogContent className="w-full p-4 gap-4 h-1/2">
          <AlertDialogHeader>
            <Heading className="text-typography-950 font-semibold">
              Create New Group
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="h-full gap-4">
            <VStack className="w-full h-full gap-4">
              <Input>
                <InputField
                  value={groupName}
                  onChangeText={setGroupName}
                  placeholder="Group Name"
                  type="text"
                />
              </Input>
              <Text bold>Choose people to add in your group:</Text>
              <ScrollView className="w-full h-full">
                <CheckboxGroup
                  className="w-full h-full gap-4"
                  value={selectedMembers}
                  onChange={(keys) => {
                    setSelectedMembers(keys);
                  }}
                >
                  {friends.map((item) => (
                    <HStack key={item.friend.id}>
                      <Checkbox
                        className="w-full gap-4"
                        key={item.friend.id}
                        value={item.friend.id}
                      >
                        <CheckboxIndicator>
                          <CheckboxIcon as={CheckIcon} />
                        </CheckboxIndicator>
                        <CheckboxLabel>
                          <HStack className="gap-2 items-center">
                            <Avatar>
                              <AvatarImage
                                src={item.friend.avatarUrl || undefined}
                              />
                              <AvatarFallbackText>
                                {getInitials(item.friend.name)}
                              </AvatarFallbackText>
                            </Avatar>
                            <Text>{item.friend.name}</Text>
                          </HStack>
                        </CheckboxLabel>
                      </Checkbox>
                    </HStack>
                  ))}
                </CheckboxGroup>
              </ScrollView>
            </VStack>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              variant="outline"
              action="secondary"
              onPress={handleClose}
              size="sm"
            >
              <ButtonText>Cancel</ButtonText>
            </Button>
            <Button size="sm" onPress={handleCreateGroup}>
              <ButtonText>Submit</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Text bold>All Your Chats</Text>
      <VStack className="gap-4">
        {chats.map((chat) => (
          <Card key={chat.id}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/chat/[id]",
                  params: { id: chat.id },
                })
              }
            >
              <HStack key={chat.id} space="md">
                <Avatar>
                  <AvatarFallbackText>SS</AvatarFallbackText>
                  <AvatarImage
                    source={{
                      uri: getChatAvatar(chat) || undefined,
                    }}
                  />
                </Avatar>
                <VStack>
                  <Heading size="sm">{getChatName(chat)}</Heading>
                  <Text size="sm">
                    {chat.lastMessage?.content || "No messages yet"}
                  </Text>
                </VStack>
              </HStack>
            </Pressable>
          </Card>
        ))}
      </VStack>
    </View>
  );
}
