import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const applyTheme = (theme) => {
  if (typeof document === 'undefined') return;

  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  // Keep the UA chrome (form controls, scrollbars, overscroll) in sync.
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'dark', // Default theme

      toggleTheme: () =>
        set((state) => {
          const nextTheme = state.theme === 'dark' ? 'light' : 'dark';

          applyTheme(nextTheme);

          return { theme: nextTheme };
        }),

      initTheme: () => {
        // Sync theme class on application startup
        const currentTheme = useThemeStore.getState().theme;
        applyTheme(currentTheme);
      },
    }),
    {
      name: 'theme-storage', // Key name in localStorage
    }
  )
);

export default useThemeStore;
