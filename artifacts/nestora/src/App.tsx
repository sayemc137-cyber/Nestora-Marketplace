import { Switch, Route, Router as WouterRouter } from "wouter";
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

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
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
      <Route path="/portal" component={PortalDashboard} />
      <Route path="/portal/properties" component={PortalProperties} />
      <Route path="/portal/properties/new" component={PortalPropertyForm} />
      <Route path="/portal/properties/:id/edit" component={PortalPropertyForm} />
      <Route path="/portal/profile" component={PortalProfile} />
      <Route path="/portal/leads" component={PortalLeads} />
      <Route path="/portal/agents" component={PortalAgents} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
