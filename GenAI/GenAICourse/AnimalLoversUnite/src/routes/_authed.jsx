import { Outlet, createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import AppLayout from "@/components/AppLayout";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  // The page renders in the browser only, so show a loader instead of an empty
  // screen while the session and the page's own data are being fetched.
  pendingComponent: AuthedPending,
  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

function AuthedPending() {
  const { t } = useLanguage();
  return (
    <AppLayout>
      <div className="flex items-center justify-center gap-2 py-24 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}
      </div>
    </AppLayout>
  );
}