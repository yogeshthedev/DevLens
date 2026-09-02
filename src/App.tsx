import { useEffect } from "react";
import { AppProviders } from "./app/providers/app-providers";
import { AppRouter } from "./app/router";
import { useAuthStore } from "./features/auth/store/auth-store";
import { useSettingsStore } from "./features/settings/store/settings-store";

function App() {
  useEffect(() => {
    useAuthStore.getState().checkSession();
    const density = useSettingsStore.getState().density;
    document.documentElement.setAttribute("data-density", density);
    document.documentElement.classList.toggle("density-compact", density === "compact");
  }, []);

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}

export default App;
