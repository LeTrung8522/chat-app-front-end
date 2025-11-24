import { Notification } from "../../../shared/schema";
import { Button, ButtonText } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import React from "react";
import { VStack } from "@/components/ui/vstack";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Box } from "@/components/ui/box";
import { Heading } from "@/components/ui/heading";
import { Bell, Check } from "lucide-react-native";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { HStack } from "@/components/ui/hstack";

export default function Notifications() {
  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const markSeenMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/notifications/${id}/seen`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  if (isLoading) {
    return (
      <Box className="h-full flex flex-col bg-background">
        <Box className="p-4 border-b border-border">
          <Skeleton className="h-8 w-40" />
        </Box>
        <Box className="flex-1 p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4">
              <Box className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </Box>
            </Card>
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <VStack className="p-4 h-full bg-background">
      {/* Header */}
      <Box className=" border-b border-border">
        <Heading className="text-2xl font-bold">Notifications</Heading>
      </Box>

      {/* Notifications list */}
      <VStack className="flex-1 overflow-auto gap-4 space-y-2 mt-4">
        {notifications.length === 0 ? (
          <Box className="flex flex-col items-center justify-center h-full text-center">
            <Box className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <Bell className="w-10 h-10 text-muted-foreground" />
            </Box>
            <Text className="text-lg font-semibold mb-2">No notifications</Text>
            <Text className="text-muted-foreground">You're all caught up!</Text>
          </Box>
        ) : (
          notifications.map((notification) => (
            <Card
              key={notification.id}
              className=""
              data-testid={`notification-${notification.id}`}
            >
              <HStack className="items-end">
                <Box>
                  <Heading
                    data-testid={`notification-title-${notification.id}`}
                  >
                    {notification.title}
                  </Heading>
                  <Text data-testid={`notification-body-${notification.id}`}>
                    {notification.body}
                  </Text>
                  <Text>
                    {formatDistanceToNow(new Date(notification.createdAt), {
                      addSuffix: true,
                    })}
                  </Text>
                </Box>
                <Box className="absolute top-4 right-4">
                  {!notification.seen && (
                    <Button
                      variant="link"
                      onPress={() => markSeenMutation.mutate(notification.id)}
                      disabled={markSeenMutation.isPending}
                      data-testid={`button-mark-seen-${notification.id}`}
                    >
                      <Check className="w-1 h-1" />
                    </Button>
                  )}
                </Box>
              </HStack>
            </Card>
          ))
        )}
      </VStack>
    </VStack>
  );
}
