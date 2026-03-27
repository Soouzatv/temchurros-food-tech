"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { toggleCategoryStatusAction } from "@/actions/categories";
import { initialActionState } from "@/features/shared/action-state";
import { Button } from "@/components/ui/button";

interface CategoryStatusFormProps {
  categoryId: string;
  isActive: boolean;
}

export function CategoryStatusForm({
  categoryId,
  isActive,
}: CategoryStatusFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    toggleCategoryStatusAction,
    initialActionState,
  );
  const lastToastKey = useRef<string>("");

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={categoryId} />
      <input type="hidden" name="nextActive" value={String(!isActive)} />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={pending}
        className="rounded-full"
      >
        {isActive ? "Desativar" : "Ativar"}
      </Button>
    </form>
  );
}
