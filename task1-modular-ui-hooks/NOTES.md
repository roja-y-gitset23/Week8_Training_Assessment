# Why dependencies and cleanup matter
1. A missing dependency leaves an effect holding values from an old render (a stale closure), e.g. it keeps fetching the old search URL.
2. A missing cleanup leaves timers and requests running after unmount or a query change, which wastes memory (leaks).
3. Old responses can then overwrite newer ones; clearTimeout and AbortController.abort() in the cleanup prevent this.