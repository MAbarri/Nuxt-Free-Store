/**
 * Scrolls a target element into view and briefly re-plays a CSS "shake"
 * animation on it — used to draw the eye to a blocking message (e.g. "out of
 * stock") when a primary action button is clicked but can't actually proceed.
 * Safe to call repeatedly in a row; each call restarts the animation even if
 * the previous one hasn't finished.
 */
export function useShakeToAttention() {
  const target = ref<HTMLElement | null>(null)
  const shaking = ref(false)

  function trigger() {
    target.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    // Toggle off then on across two render ticks so Vue removes and re-adds
    // the animation class even if it's already applied (otherwise a second
    // click while still shaking would be a no-op, since the class never changed).
    shaking.value = false
    nextTick(() => {
      shaking.value = true
    })
  }

  function onAnimationEnd() {
    shaking.value = false
  }

  return { target, shaking, trigger, onAnimationEnd }
}
