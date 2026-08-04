import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import AppRoutes from "./routes/AppRouter";
import { QueryProvider } from "./providers/QueryProvider";
import { AuthBootstrap } from "./providers/AuthBootstrap";
// import "./index.css";

function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <AuthBootstrap>
          <Toaster position="top-right" richColors closeButton />
          <AppRoutes />
        </AuthBootstrap>
      </BrowserRouter>
    </QueryProvider>
  );
}

export default App;

