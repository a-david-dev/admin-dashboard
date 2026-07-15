"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

type ActionState = {
  ok?: boolean;
  message?: string;
} | null;

export function ActionToast({ state }: { state: ActionState }) {
  const lastMessage = useRef<string | null>(null);

  useEffect(() => {
    if (!state?.message || state.message === lastMessage.current) return;

    lastMessage.current = state.message;
    if (state.ok) {
      toast.success(state.message);
    } else {
      toast.warning(state.message);
    }
  }, [state]);

  return null;
}
