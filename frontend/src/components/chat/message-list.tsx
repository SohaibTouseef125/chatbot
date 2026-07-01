"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChatMessage } from "./message";
import type { Message } from "@/types";

interface Props {
  messages: Message[];
  isLoading: boolean;
  streamingContent?: string;
  onCopy: (content: string) => void;
  onRegenerate?: () => void;
}

export function MessageList({ messages, isLoading, streamingContent, onCopy, onRegenerate }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground p-8 text-center">
        <div>
          <p className="text-lg font-medium mb-1">Start a conversation</p>
          <p className="text-sm">Type a message below to begin chatting with AI.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {messages.map((msg, i) => (
        <ChatMessage
          key={msg.id}
          message={msg}
          onCopy={() => onCopy(msg.content)}
          onRegenerate={i === messages.length - 1 && msg.role === "assistant" ? onRegenerate : undefined}
          isLast={i === messages.length - 1}
        />
      ))}
      {isLoading && (
        <div className="flex w-full gap-4 px-4 py-6 bg-muted/50">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white text-sm font-bold">
            AI
          </div>
          <div className="min-w-0 flex-1">
            {streamingContent ? (
              <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingContent}</ReactMarkdown>
              </div>
            ) : (
              <div className="flex items-center gap-1 pt-2">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
              </div>
            )}
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
