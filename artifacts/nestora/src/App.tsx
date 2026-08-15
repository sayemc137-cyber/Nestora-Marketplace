import { useEffect, useRef, type ReactNode } from "react";
import { ClerkProvider, RedirectToSignIn, SignIn, SignUp, useAuth, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import Buy from "@/pages/Buy";
import Rent from "@/pages/Rent";
import NewProjects from "@/pages/NewProjects";
import PropertyDetail from "@/pages/PropertyDetail";
import ProjectDetail from "@/pages/ProjectDetail";
import Companies from "@/pages/Companies";
import CompanyProfile from "@/pages/CompanyProfile";
import Agents from "@/pages/Agents";
import AgentProfile from "@/pages/AgentProfile";
import LocationLanding from "@/pages/LocationLanding";
import SearchResults from "@/pages/Search";

import PortalDashboard from "@/pages/portal/PortalDashboard";
import PortalProperties from "@/pages/portal/PortalProperties";
import PortalPropertyForm from "@/pages/portal/PortalPropertyForm";
import PortalProfile from "@/pages/portal/PortalProfile";
import PortalLeads from "@/pages/portal/PortalLeads";
import PortalAgents from "@/pages/portal/PortalAgents";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

function stripBase(path: string) {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#D4AF37",
    colorForeground: "#0F172A",
    colorMutedForeground: "#64748B",
    colorDanger: "#B91C1C",
    colorBackground: "#FFFFFF",
    colorInput: "#F8F9FA",
    colorInputForeground: "#0F172A",
    colorNeutral: "#CBD5E1",
    fontFamily: "Inter, sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-primary",
    headerSubtitle: "text-slate-600",
    socialButtonsBlockButtonText: "text-primary",
    formFieldLabel: "text-primary",
    footerActionLink: "text-primary font-medium",
    footerActionText: "text-slate-600",
    dividerText: "text-slate-500",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-emerald-700",
    alertText: "text-red-700",
    logoBox: "h-10",
    logoImage: "h-10 w-auto",
    socialButtonsBlockButton: "border-slate-200 hover:bg-slate-50",
    formButtonPrimary: "bg-primary text-white hover:bg-primary/90",
    formFieldInput: "border-slate-200 focus:border-accent focus:ring-accent",
    footerAction: "bg-transparent",
    dividerLine: "bg-slate-200",
    alert: "border-red-200 bg-red-50",
    otpCodeFieldInput: "border-slate-200",
    formFieldRow: "gap-1",
    main: "bg-white",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary px-4 py-8">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary px-4 py-8">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const previousUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (previousUserId.current !== undefined && previousUserId.current !== userId) {
        queryClient.clear();
      }
      previousUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener]);

  return null;
}

function HomeRoute() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) {
    return <div className="min-h-screen bg-primary" aria-label="Loading Nestora" />;
  }
  return isSignedIn ? <Redirect to="/portal" /> : <Home />;
}

function PortalGuard({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) {
    return <div className="min-h-screen bg-secondary" aria-label="Loading portal" />;
  }
  if (!isSignedIn) {
    return <RedirectToSignIn redirectUrl={`${basePath}/portal`} />;
  }
  return <>{children}</>;
}

function PortalDashboardRoute() {
  return <PortalGuard><PortalDashboard /></PortalGuard>;
}

function PortalPropertiesRoute() {
  return <PortalGuard><PortalProperties /></PortalGuard>;
}

function PortalPropertyFormRoute() {
  return <PortalGuard><PortalPropertyForm /></PortalGuard>;
}

function PortalProfileRoute() {
  return <PortalGuard><PortalProfile /></PortalGuard>;
}

function PortalLeadsRoute() {
  return <PortalGuard><PortalLeads /></PortalGuard>;
}

function PortalAgentsRoute() {
  return <PortalGuard><PortalAgents /></PortalGuard>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRoute} />
      <Route path="/buy" component={Buy} />
      <Route path="/rent" component={Rent} />
      <Route path="/new-projects" component={NewProjects} />
      <Route path="/properties/:id" component={PropertyDetail} />
      <Route path="/projects/:id" component={ProjectDetail} />
      <Route path="/companies" component={Companies} />
      <Route path="/companies/:id" component={CompanyProfile} />
      <Route path="/agents" component={Agents} />
      <Route path="/agents/:id" component={AgentProfile} />
      <Route path="/locations/:id" component={LocationLanding} />
      <Route path="/search" component={SearchResults} />

      {/* Company Portal */}
      <Route path="/portal" component={PortalDashboardRoute} />
      <Route path="/portal/properties" component={PortalPropertiesRoute} />
      <Route path="/portal/properties/new" component={PortalPropertyFormRoute} />
      <Route path="/portal/properties/:id/edit" component={PortalPropertyFormRoute} />
      <Route path="/portal/profile" component={PortalProfileRoute} />
      <Route path="/portal/leads" component={PortalLeadsRoute} />
      <Route path="/portal/agents" component={PortalAgentsRoute} />

      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back to Nestora",
            subtitle: "Sign in to manage your real estate workspace",
          },
        },
        signUp: {
          start: {
            title: "Create your Nestora account",
            subtitle: "Start your journey in Bangladesh real estate",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ClerkQueryClientCacheInvalidator />
          <Switch>
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Router />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
