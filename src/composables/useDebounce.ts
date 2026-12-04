import { onScopeDispose, ref, watch, type Ref } from 'vue'

/**
 * Returns a copy of `source` that only updates after the value has stopped
 * changing for `delay` milliseconds. Used to avoid filtering on every keystroke.
 */
export function useDebounce<T>(source: Ref<T>, delay = 250): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  // Do not fire after the component that used the composable is gone.
  onScopeDispose(() => clearTimeout(timer))

  return debounced
}
