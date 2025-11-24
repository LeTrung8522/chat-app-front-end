import { ToastAndroid, View } from "react-native";
import { useRouter } from "expo-router";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Chat, FriendWithUser } from "../../../shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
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
import { Input, InputField } from "@/components/ui/input";
import React from "react";
import { HStack } from "@/components/ui/hstack";
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { Pressable } from "@/components/ui/pressable";
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetItem,
  ActionsheetItemText,
} from "@/components/ui/actionsheet";
import { Card } from "@/components/ui/card";

export default function TabTwoScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [showActionsheet, setShowActionsheet] = React.useState(false);
  const [addPhone, setAddPhone] = useState("");
  const [showAlertDialog, setShowAlertDialog] = React.useState(false);
  const handleClose = () => setShowAlertDialog(false);
  const handleCloseAction = () => setShowActionsheet(false);
  const { data: friends = [], isLoading } = useQuery<FriendWithUser[]>({
    queryKey: ["/api/friends"],
  });

  const { data: chats = [] } = useQuery<Chat[]>({
    queryKey: ["/api/chats"],
  });

  const startChatMutation = useMutation({
    mutationFn: async (friendUserId: string) => {
      const res = await apiRequest("POST", "/api/chats", {
        type: "private",
        memberIds: [friendUserId],
      });
      return await res.json();
    },
    onSuccess: (chat: Chat) => {
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      router.push({
        pathname: "/chat/[id]",
        params: { id: chat.id },
      });
    },
  });

  const addFriendMutation = useMutation({
    mutationFn: async (phone: string) => {
      const res = await apiRequest("POST", "/api/friends", {
        friendPhone: phone,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      setAddPhone("");
      handleClose();
      ToastAndroid.show(
        "Your friend request has been sent successfully.",
        ToastAndroid.SHORT
      );
    },
    onError: (error: Error) => {
      ToastAndroid.show("Failed to send request.", ToastAndroid.SHORT);
    },
  });

  const removeFriendMutation = useMutation({
    mutationFn: async (friendId: string) => {
      await apiRequest("DELETE", `/api/friends/${friendId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      ToastAndroid.show("Friend removed successfully.", ToastAndroid.SHORT);
    },
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleStartChat = (friendUserId: string) => {
    // Check if a private chat already exists with this friend
    const existingChat = chats.find(
      (chat) =>
        chat.type === "private" &&
        chat.members?.some((m) => m.userId === friendUserId)
    );

    if (existingChat) {
      router.push({
        pathname: "/chat/[id]",
        params: { id: existingChat.id },
      });
      handleCloseAction();
    } else {
      startChatMutation.mutate(friendUserId);
    }
  };

  const handleRemoveFriend = (id: string) => {
    removeFriendMutation.mutate(id);
    handleCloseAction();
  };

  const acceptedFriends = friends.filter((f) => f.status === "accepted");

  // Separate received vs sent requests
  const receivedRequests = friends.filter(
    (f) => f.status === "pending" && f.friendId === user?.id
  );
  const sentRequests = friends.filter(
    (f) => f.status === "pending" && f.userId === user?.id
  );

  const navigateToFriendRequests = () => {
    router.push({
      pathname: "/friend-requests",
      params: { requests: JSON.stringify(receivedRequests) },
    });
  };

  return (
    <View className="flex-1 gap-4 p-4">
      <Button
        variant="outline"
        className="w-full h-12"
        onPress={() => setShowAlertDialog(true)}
      >
        <ButtonText>Add friend</ButtonText>
      </Button>
      <AlertDialog
        className="w-full p-4"
        isOpen={showAlertDialog}
        onClose={handleClose}
        size="lg"
      >
        <AlertDialogBackdrop />
        <AlertDialogContent className="w-full p-4 gap-4">
          <AlertDialogHeader>
            <Heading className="text-typography-950 font-semibold">
              Add New Friend
            </Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="gap-4">
            <Input>
              <InputField
                value={addPhone}
                onChangeText={setAddPhone}
                placeholder="Phone number"
                type="text"
              />
            </Input>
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
            <Button
              size="sm"
              onPress={() => addFriendMutation.mutate(addPhone)}
            >
              <ButtonText>Submit</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Button
        variant="outline"
        className="w-full h-12"
        onPress={navigateToFriendRequests}
      >
        <ButtonText>Friend Requests</ButtonText>
      </Button>
      <Text bold>All Your Friends </Text>
      {acceptedFriends.map((item) => (
        <Card key={item.id}>
          <Pressable key={item.id} onPress={() => setShowActionsheet(true)}>
            <HStack className="gap-2 items-center">
              <Avatar>
                <AvatarImage src={item.friend.avatarUrl || undefined} />
                <AvatarFallbackText>
                  {getInitials(item.friend.name)}
                </AvatarFallbackText>
              </Avatar>
              <Text>{item.friend.name}</Text>
            </HStack>
          </Pressable>
          <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
            <ActionsheetBackdrop />
            <ActionsheetContent>
              <ActionsheetDragIndicatorWrapper>
                <ActionsheetDragIndicator />
              </ActionsheetDragIndicatorWrapper>
              <ActionsheetItem onPress={() => handleStartChat(item.friendId)}>
                <ActionsheetItemText>Start Chat</ActionsheetItemText>
              </ActionsheetItem>
              <ActionsheetItem onPress={() => handleRemoveFriend(item.id)}>
                <ActionsheetItemText>Delete</ActionsheetItemText>
              </ActionsheetItem>
              <ActionsheetItem onPress={handleCloseAction}>
                <ActionsheetItemText>Cancel</ActionsheetItemText>
              </ActionsheetItem>
            </ActionsheetContent>
          </Actionsheet>
        </Card>
      ))}
    </View>
  );
}
