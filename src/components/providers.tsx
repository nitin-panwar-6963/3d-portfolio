import SocketContextProvider from "@/contexts/socketio";
import Preloader from "./preloader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "./ui/toaster";

import { TooltipProvider } from "./ui/tooltip";
import { DocViewerProvider } from "./doc-viewer";

export const Providers = ({ children }: { children: React.ReactNode }) => {
  return <ThemeProvider
    attribute="class"
    defaultTheme="dark"
    enableSystem={false}
    disableTransitionOnChange
  >
    <Preloader>
      <SocketContextProvider>
        <TooltipProvider>
          <DocViewerProvider>{children}</DocViewerProvider>
        </TooltipProvider>
        <Toaster />
      </SocketContextProvider>
    </Preloader>
  </ThemeProvider>;
};
