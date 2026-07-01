"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, MessageSquare, PanelLeftClose, PanelLeft, LogOut, Sun, Moon } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useTheme } from "@/store/theme";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import type { Conversation } from "@/types";

interface Props {
  conversations: Conversation[];
  onSelect: (id: number) => void;
  onNew: () => void;
  onDelete: (id: number) => void;
}

export function Sidebar({ conversations, onSelect, onNew, onDelete }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const { logout, user } = useAuth();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const params = useParams();
  const activeId = params?.id ? Number(params.id) : null;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div
      className={cn(
        "flex flex-col border-r bg-background transition-all duration-300",
        collapsed ? "w-14" : "w-64"
      )}
    >
      <div className="flex items-center justify-between border-b p-3">
        {!collapsed && <span className="font-semibold text-sm">Chats</span>}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="shrink-0"
        >
          {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
      </div>

      <div className="p-2">
        <Button
          variant="outline"
          size={collapsed ? "icon" : "default"}
          className={cn("w-full", collapsed ? "" : "justify-start")}
          onClick={onNew}
        >
          <Plus className="h-4 w-4" />
          {!collapsed && "New Chat"}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 p-2">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={cn(
              "group flex items-center gap-2 rounded-md px-3 py-2 text-sm cursor-pointer transition-colors",
              activeId === conv.id
                ? "bg-accent text-accent-foreground"
                : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
            )}
            onClick={() => onSelect(conv.id)}
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{conv.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(conv.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="border-t p-2 space-y-1">
        <Button variant="ghost" size={collapsed ? "icon" : "sm"} className="w-full justify-start" onClick={toggle}>
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {!collapsed && (theme === "dark" ? "Light Mode" : "Dark Mode")}
        </Button>
        <Button variant="ghost" size={collapsed ? "icon" : "sm"} className="w-full justify-start" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          {!collapsed && "Logout"}
        </Button>
        {!collapsed && user && (
          <div className="px-3 py-1.5 text-xs text-muted-foreground truncate">{user.username}</div>
        )}
      </div>
    </div>
  );
}
