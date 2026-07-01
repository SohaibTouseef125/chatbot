const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) return undefined as T;

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  return res.json();
}

export const api = {
  auth: {
    register: (body: { email: string; username: string; password: string }) =>
      request<{ access_token: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    login: (body: { username: string; password: string }) =>
      request<{ access_token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    me: () => request<{ id: number; email: string; username: string }>("/api/auth/me"),
  },
  chat: {
    listConversations: () =>
      request<import("@/types").Conversation[]>("/api/chat/conversations"),
    createConversation: (title?: string) =>
      request<import("@/types").Conversation>("/api/chat/conversations", {
        method: "POST",
        body: JSON.stringify({ title: title || "New Chat" }),
      }),
    getConversation: (id: number) =>
      request<import("@/types").ConversationDetail>(`/api/chat/conversations/${id}`),
    renameConversation: (id: number, title: string) =>
      request<import("@/types").Conversation>(`/api/chat/conversations/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ title }),
      }),
    deleteConversation: (id: number) =>
      request<void>(`/api/chat/conversations/${id}`, { method: "DELETE" }),
    getMessages: (id: number) =>
      request<import("@/types").Message[]>(`/api/chat/conversations/${id}/messages`),
    sendMessageStream: (conversationId: number, content: string): Promise<Response> => {
      const token = getToken();
      return fetch(`${API_URL}/api/chat/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content }),
      });
    },
  },
};
