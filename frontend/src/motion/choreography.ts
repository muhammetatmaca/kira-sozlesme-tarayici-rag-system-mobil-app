// Source: frontend.yaml → motion.choreography

import { durations } from "./durations";
import { easings } from "./easings";

export const choreography = {
  // Ref: motion.choreography
  page_enter: {
    sequence: "stagger_children",
    stagger_delay: 50,
    child_animation: "opacity 0→1 + translateY(12px→0)",
    easing: easings.decelerate,
    duration: durations.slow,
  },
  accordion_expand: {
    height: { duration: durations.normal, easing: easings.standard },
    content_fade: { delay: 100, duration: durations.fast, easing: easings.decelerate },
    icon_rotate: { duration: durations.normal, easing: easings.smooth },
  },
  score_count_up: {
    number: { duration: 1000, easing: easings.decelerate },
    ring_fill: { duration: 1200, easing: easings.spring, delay: 200 },
    status_text: { delay: 800, duration: durations.fast, easing: easings.decelerate },
  },
  list_item_appear: {
    type: "stagger_from_top",
    stagger: 40,
    animation: "opacity 0→1 + translateY(8px→0)",
    duration: durations.fast,
    easing: easings.decelerate,
  },
} as const;
