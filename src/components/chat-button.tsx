import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

type ChatButtonProps = {
  to: string;
  params?: Record<string, string>;
};

export function ChatButton({ to, params }: ChatButtonProps) {
  return (
    <Link to={to} params={params as any} className="chat-btn" aria-label="Chat" title="Chat">
      <MessageCircle size={18} strokeWidth={2} />
    </Link>
  );
}
