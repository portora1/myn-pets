export type Motion = "idle" | "walk" | "drag";

export const MOTION_EVENT_TYPES = ["click", "dragStart", "dragEnd"] as const;
export type MotionEventType = (typeof MOTION_EVENT_TYPES)[number];
export type MotionEvent = { type: MotionEventType };

export function isMotionEventType(v: unknown): v is MotionEventType {
  return MOTION_EVENT_TYPES.includes(v as MotionEventType);
}

export function nextMotion(current: Motion, event: MotionEvent): Motion {
  switch (event.type) {
    case "click":
      // クリックで idle ⇄ walk。ドラッグ中は無視
      if (current === "idle") return "walk";
      if (current === "walk") return "idle";
      return current;
    case "dragStart":
      return "drag";
    case "dragEnd":
      // 離したら idle に戻る(元の状態に戻したくなったらここを変える)
      return current === "drag" ? "idle" : current;
  }
}

// 現在の状態を持ち、変化したときだけ通知する(Electronには依存しない)
export function createMotionState(onChange: (motion: Motion) => void) {
  let motion: Motion = "idle";
  return {
    current: () => motion,
    dispatch(event: MotionEvent) {
      const next = nextMotion(motion, event);
      if (next === motion) return;
      motion = next;
      onChange(motion);
    },
  };
}