# When memoization helps vs hurts
1. It helps when a parent re-renders often (the timer) and many children get unchanged props.
2. It hurts when props change every render or components are cheap: comparing and caching cost time and memory.
3. Profile first, then memoize, keeping props stable with useCallback and useMemo.