"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import type { Message } from "@/types";

interface Props {
  message: Message;
  onCopy: () => void;
  onRegenerate?: () => void;
  isLast?: boolean;
}

export function ChatMessage({ message, onCopy, onRegenerate, isLast }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "flex w-full gap-4 px-4 py-6",
        message.role === "assistant" ? "bg-muted/50" : ""
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold select-none">
        {message.role === "user" ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            U
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-white">
            AI
          </div>
        )}
      </div>
      <div className="flex-1 space-y-2 overflow-hidden">
        <div className="prose prose-sm dark:prose-invert max-w-none break-words">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            title="Copy message"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          {message.role === "assistant" && isLast && onRegenerate && (
            <button
              onClick={onRegenerate}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              title="Regenerate response"
            >
              Regenerate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
