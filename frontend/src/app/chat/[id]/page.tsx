"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import { api } from "@/lib/api";
import { ChatInput } from "@/components/chat/chat-input";
import { MessageList } from "@/components/chat/message-list";
import { Sidebar } from "@/components/layout/sidebar";
import type { Conversation, Message } from "@/types";

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const conversationId = params.id ? Number(params.id) : null;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const list = await api.chat.listConversations();
      setConversations(list);
    } catch {
      // ignore
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) return;
    try {
      const msgs = await api.chat.getMessages(conversationId);
      setMessages(msgs);
    } catch {
      // ignore
    }
  }, [conversationId]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      fetchConversations();
    }
  }, [user, authLoading, router, fetchConversations]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [conversationId, fetchMessages]);

  const handleNewConversation = async () => {
    try {
      const conv = await api.chat.createConversation();
      setConversations((prev) => [conv, ...prev]);
      router.push(`/chat/${conv.id}`);
    } catch {
      // ignore
    }
  };

  const handleSelectConversation = (id: number) => {
    router.push(`/chat/${id}`);
  };

  const handleDeleteConversation = async (id: number) => {
    try {
      await api.chat.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (conversationId === id) {
        router.push("/chat");
      }
    } catch {
      // ignore
    }
  };

  const handleSend = async (content: string) => {
    if (!conversationId) return;
    setError(null);
    const tempUserMsg: Message = {
      id: Date.now(),
      conversation_id: conversationId,
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsLoading(true);
    setStreamingContent("");

    try {
      const resp = await api.chat.sendMessageStream(conversationId, content);
      if (!resp.ok) {
        const errBody = await resp.text();
        throw new Error(errBody || `HTTP ${resp.status}`);
      }
      const reader = resp.body?.getReader();
      const decoder = new TextDecoder();
      let full = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          full += chunk;
          setStreamingContent(full);
        }
      }

      if (full.startsWith("Error:")) {
        setError(full);
      } else {
        const assistantMsg: Message = {
          id: Date.now() + 1,
          conversation_id: conversationId,
          role: "assistant",
          content: full,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
      setStreamingContent("");
      fetchConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // fallback
    }
  };

  const handleRegenerate = async () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      setMessages((prev) => prev.slice(0, -1));
      await handleSend(lastUserMsg.content);
    }
  };

  if (authLoading) return null;

  return (
    <div className="flex h-screen">
      <Sidebar
        conversations={conversations}
        onSelect={handleSelectConversation}
        onNew={handleNewConversation}
        onDelete={handleDeleteConversation}
      />
      <div className="flex flex-1 flex-col">
        {error && (
          <div className="mx-4 mt-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
            <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
          </div>
        )}
        <MessageList
          messages={messages}
          isLoading={isLoading}
          streamingContent={streamingContent}
          onCopy={handleCopy}
          onRegenerate={handleRegenerate}
        />
        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
}
