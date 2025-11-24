// Reference: javascript_auth_all_persistance blueprint
import { Text } from "@/components/ui/text";
import { Link, LinkText } from "@/components/ui/link";
import { Image } from "@/components/ui/image";
import {
  Send,
  Check,
  CheckCheck,
  Image as ImageIcon,
  Paperclip,
} from "lucide-react-native";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { ScrollView, View } from "react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { ChatWithDetails, MessageWithSender } from "../../../shared/schema";
import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { Input, InputField } from "@/components/ui/input";
import { HStack } from "@/components/ui/hstack";
import { WS_URL } from "@/api.config";
import { VStack } from "@/components/ui/vstack";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Heading } from "@/components/ui/heading";
export default function ChatRoom() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [isFileDialogOpen, setIsFileDialogOpen] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nav = useNavigation();

  const { data: chat, isLoading: chatLoading } = useQuery<ChatWithDetails>({
    queryKey: ["/api/chats", id],
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<
    MessageWithSender[]
  >({
    queryKey: ["/api/chats", id, "messages"],
  });

  useEffect(() => {
    nav.setOptions({
      headerTitle: chat?.name,
    });
  }, [id]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({
      content,
      fileUrl,
      messageType,
    }: {
      content?: string;
      fileUrl?: string;
      messageType: "text" | "image" | "file";
    }) => {
      const res = await apiRequest("POST", `/api/chats/${id}/messages`, {
        content: content || null,
        fileUrl: fileUrl || null,
        messageType,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/chats", id, "messages"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      setMessage("");
    },
  });

  const handleSend = () => {
    if (message.trim()) {
      sendMessageMutation.mutate({
        content: message.trim(),
        messageType: "text",
      });
    }
  };

  const handleTyping = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "typing",
          userId: user?.id,
          userName: user?.name,
        })
      );
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      // Stop typing indicator after 3 seconds
    }, 3000);
  };

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (id && messages.length > 0) {
      apiRequest("PATCH", `/api/chats/${id}/messages/read`, {}).then(() => {
        // Invalidate chats list to update unread badge
        queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      });
    }
  }, [id, messages.length]);

  // WebSocket connection - Reference: javascript_websocket blueprint
  useEffect(() => {
    if (!id) return;

    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "join_chat", id }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_message") {
        queryClient.invalidateQueries({
          queryKey: ["/api/chats", id, "messages"],
        });
        queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
      } else if (data.type === "typing") {
        const userName = data.userName;
        if (!typingUsers.includes(userName)) {
          setTypingUsers((prev) => [...prev, userName]);
          setTimeout(() => {
            setTypingUsers((prev) => prev.filter((u) => u !== userName));
          }, 3000);
        }
      } else if (data.type === "message_status") {
        queryClient.invalidateQueries({
          queryKey: ["/api/chats", id, "messages"],
        });
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
    };

    wsRef.current = ws;

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [id]);

  const getChatName = () => {
    if (!chat) return "";
    if (chat.type === "group") {
      return chat.name || "Group Chat";
    }
    // For private chat, get the OTHER person (not current user)
    const otherMember = chat.members.find((m) => m.userId !== user?.id);
    return otherMember?.user?.name || "Private Chat";
  };

  const handleSendFile = () => {
    if (fileUrl.trim()) {
      const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileUrl);
      sendMessageMutation.mutate({
        fileUrl: fileUrl.trim(),
        content: message.trim() || undefined,
        messageType: isImage ? "image" : "file",
      });
      setFileUrl("");
    }
  };

  const handleClose = () => {
    setIsFileDialogOpen(false);
  };

  const getChatAvatar = () => {
    if (!chat) return undefined;
    if (chat.type === "group") {
      return undefined; // Could use group avatar in future
    }
    // For private chat, get the OTHER person's avatar
    const otherMember = chat.members.find((m) => m.userId !== user?.id);
    return otherMember?.user?.avatarUrl || undefined;
  };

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
      {/* Messages */}
      <ScrollView
        className="gap-4"
        ref={scrollRef}
        onContentSizeChange={() =>
          scrollRef.current?.scrollToEnd({ animated: true })
        }
      >
        {messages.length === 0 ? (
          <Box className="flex items-center justify-center h-full text-center">
            <Box className="space-y-2">
              <Text className="text-muted-foreground">No messages yet</Text>
              <Text className="text-sm text-muted-foreground">
                Start the conversation!
              </Text>
            </Box>
          </Box>
        ) : (
          messages.map((msg, index) => {
            const isOwnMessage = msg.senderId === user?.id;
            const showAvatar =
              index === 0 || messages[index - 1].senderId !== msg.senderId;

            return (
              <HStack
                key={msg.id}
                className={"gap-4 items-center mt-4"}
                reversed={!isOwnMessage}
                data-testid={`message-${msg.id}`}
              >
                <VStack className="items-center gap-2 mt-2">
                  <Avatar className={"h-8 w-8"}>
                    <AvatarImage src={msg.sender.avatarUrl || undefined} />
                    <AvatarFallbackText>
                      {getInitials(msg.sender.name)}
                    </AvatarFallbackText>
                  </Avatar>
                  <Text className="text-xs text-muted-foreground">
                    {msg.sender.name}
                  </Text>
                </VStack>

                <HStack className="items-center gap-2" reversed={!isOwnMessage}>
                  {msg.messageType === "image" && msg.fileUrl ? (
                    <VStack className="gap-2">
                      <Image
                        source={{
                          uri: msg.fileUrl,
                        }}
                        alt="Shared image"
                        className="max-w-xs max-h-64 rounded-lg object-cover"
                      />
                      <Text className="hidden text-sm p-2">
                        Image failed to load
                      </Text>
                      {msg.content != null && (
                        <Card variant="outline">
                          <Text className="text-sm">{msg.content}</Text>
                        </Card>
                      )}
                    </VStack>
                  ) : msg.messageType === "file" && msg.fileUrl ? (
                    <Card variant="outline">
                      <Link
                        href={msg.fileUrl}
                        className="flex items-center gap-2 hover:underline"
                      >
                        <HStack className="gap-2">
                          <LinkText className="text-sm">
                            {msg.content || "File attachment"}
                          </LinkText>
                          <Paperclip size={16} />
                        </HStack>
                      </Link>
                    </Card>
                  ) : (
                    <Card variant="outline">
                      <Text className="text-sm">{msg.content}</Text>
                    </Card>
                  )}
                  <Text className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(msg.createdAt), {
                      addSuffix: true,
                    })}
                  </Text>
                </HStack>
              </HStack>
            );
          })
        )}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <HStack className="flex gap-2 items-center px-4 py-2">
            <Box className="flex gap-1">
              <Box
                className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              />
              <Box
                className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              />
              <Box
                className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              />
            </Box>
            <Text className="text-sm text-muted-foreground">
              {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"}{" "}
              typing...
            </Text>
          </HStack>
        )}
      </ScrollView>

      {/* Input */}
      <Box className="border-t border-border bg-card">
        <HStack className="mt-4 gap-2 items-center">
          <Input
            className="w-80"
            variant="outline"
            size="md"
            isDisabled={false}
            isInvalid={false}
            isReadOnly={false}
          >
            <InputField
              value={message}
              onChange={(e) => {
                setMessage(e.nativeEvent.text);
                handleTyping();
              }}
              placeholder="Type a message..."
              className="flex-1 rounded-full"
              data-testid="input-message"
            />
          </Input>

          <AlertDialog isOpen={isFileDialogOpen} onClose={handleClose}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <Heading>Send Image or File</Heading>
              </AlertDialogHeader>
              <VStack className="w-full mt-4">
                <VStack className="space-y-2">
                  <Heading>Image/File URL</Heading>
                  <Input
                    className="w-full"
                    variant="outline"
                    size="md"
                    isDisabled={false}
                    isInvalid={false}
                    isReadOnly={false}
                  >
                    <InputField
                      value={fileUrl}
                      onChange={(e) => {
                        setFileUrl(e.nativeEvent.text);
                      }}
                      placeholder="https://example.com/image.jpg"
                      className="flex-1 rounded-full"
                      data-testid="input-file-url"
                    />
                  </Input>
                  <Text className="text-xs text-muted-foreground">
                    Paste a link to an image (.jpg, .png, .gif) or file
                  </Text>
                </VStack>
                <VStack className="space-y-2 w-full">
                  <Heading>Caption (optional)</Heading>
                  <Input
                    className="w-full"
                    variant="outline"
                    size="md"
                    isDisabled={false}
                    isInvalid={false}
                    isReadOnly={false}
                  >
                    <InputField
                      value={message}
                      onChange={(e) => {
                        setMessage(e.nativeEvent.text);
                      }}
                      placeholder="Type a caption..."
                      className="flex-1 rounded-full w-full"
                      data-testid="input-message"
                    />
                  </Input>
                </VStack>
                <HStack className="gap-4 justify-end mt-4">
                  <Button
                    variant="outline"
                    onPress={handleClose}
                    data-testid="button-send-file"
                  >
                    <Text>Cancel</Text>
                  </Button>
                  <Button
                    variant="solid"
                    onPress={handleSendFile}
                    disabled={!fileUrl.trim() || sendMessageMutation.isPending}
                    data-testid="button-send-file"
                  >
                    <ButtonText>
                      {sendMessageMutation.isPending ? "Sending..." : "Send"}
                    </ButtonText>
                  </Button>
                </HStack>
              </VStack>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            size="lg"
            variant="outline"
            onPress={() => setIsFileDialogOpen(true)}
            className="rounded-full p-3.5"
            data-testid="button-attach"
          >
            <Paperclip size={16} className="w-2 h-4" />
          </Button>
          <Button
            variant="outline"
            className="rounded-full p-3.5"
            onPress={handleSend}
            disabled={!message.trim() || sendMessageMutation.isPending}
            data-testid="button-send"
          >
            <Send size={16} className="w-3 h-4" />
          </Button>
        </HStack>
      </Box>
    </View>
  );
}
