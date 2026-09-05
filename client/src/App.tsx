import { Route, Switch } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import HeyConsole from "@/hey/HeyConsole";
import NotFound from "@/pages/not-found";

/**
 * hey.dejliglama.dk and the apex are one Vercel project and one bundle, so the
 * hostname decides which app the root path renders. /hey always reaches the
 * console, which is what the bridge serves locally.
 */
function isHeySubdomain(): boolean {
  return window.location.hostname.split(".")[0] === "hey";
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={isHeySubdomain() ? HeyConsole : Home} />
      <Route path="/hey" component={HeyConsole} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
