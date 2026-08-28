import { AppProviders } from "./app/providers/app-proiders";
import { AppRouter } from "./app/router";

function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}

export default App;
