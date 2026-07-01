"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/auth";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function ChatIndexPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user && !creating) {
      setCreating(true);
      api.chat
        .createConversation()
        .then((conv) => router.replace(`/chat/${conv.id}`))
        .catch(() => {});
    }
  }, [user, isLoading, router, creating]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );
}
