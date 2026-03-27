"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { toggleCouponStatusAction } from "@/actions/coupons";
import { Button } from "@/components/ui/button";
import { initialActionState } from "@/features/shared/action-state";

interface CouponStatusFormProps {
  couponId: string;
  isActive: boolean;
}

export function CouponStatusForm({ couponId, isActive }: CouponStatusFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    toggleCouponStatusAction,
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
      <input type="hidden" name="id" value={couponId} />
      <input type="hidden" name="nextActive" value={String(!isActive)} />
      <Button type="submit" size="sm" variant="outline" disabled={pending} className="rounded-full">
        {isActive ? "Desativar" : "Ativar"}
      </Button>
    </form>
  );
}
