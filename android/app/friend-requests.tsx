// Reference: javascript_auth_all_persistance blueprint
import { Text } from '@/components/ui/text';
import React from "react";
import { useLocalSearchParams } from 'expo-router';
import { ToastAndroid, View } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from '@/components/ui/card';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Avatar, AvatarFallbackText, AvatarImage } from '@/components/ui/avatar';
import { Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, ActionsheetItem, ActionsheetItemText } from '@/components/ui/actionsheet';

export default function FriendRequests() {
  const [showActionsheet, setShowActionsheet] = React.useState(false);
  const handleCloseAction = () => setShowActionsheet(false);
  const params = useLocalSearchParams();
  const requestsParam = Array.isArray(params.requests) ? params.requests[0] : params.requests;
  const requests = requestsParam ? JSON.parse(requestsParam) : [];

  const acceptFriendMutation = useMutation({
    mutationFn: async (friendId: string) => {
      const res = await apiRequest("PUT", `/api/friends/${friendId}/accept`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
      ToastAndroid.show('Friend request accepted.', ToastAndroid.SHORT);
    },
  });

    const removeFriendMutation = useMutation({
      mutationFn: async (friendId: string) => {
        await apiRequest("DELETE", `/api/friends/${friendId}`, {});
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/friends"] });
        ToastAndroid.show('Friend removed successfully.', ToastAndroid.SHORT);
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

      const handleRemoveFriend = (id : string) => {
        removeFriendMutation.mutate(id);
        handleCloseAction();
      };
      const handleAcceptFriend = (id : string) => {
        acceptFriendMutation.mutate(id);
        handleCloseAction();
      };

  return (
    <View className="flex-1 gap-4">
    {requests.map((request) => (
        <Card key={request.id}>
                <Pressable key={request.id} onPress={() => setShowActionsheet(true)}>
                    <HStack className='gap-2 items-center'>
                    <Avatar>
                            <AvatarImage src={request.friend.avatarUrl || undefined} />
                            <AvatarFallbackText>
                              {getInitials(request.friend.name)}
                            </AvatarFallbackText>
                    </Avatar>
                    <Text>{request.friend.name}</Text>
                    </HStack>
                </Pressable>
                <Actionsheet isOpen={showActionsheet} onClose={handleCloseAction}>
      <ActionsheetBackdrop />
        <ActionsheetContent>
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>
          <ActionsheetItem onPress={() => handleAcceptFriend(request.id)}>
            <ActionsheetItemText>Accept</ActionsheetItemText>
          </ActionsheetItem>
          <ActionsheetItem onPress={() => handleRemoveFriend(request.id)}>
            <ActionsheetItemText>Reject</ActionsheetItemText>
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
