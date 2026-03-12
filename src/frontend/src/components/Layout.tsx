import { Button } from "@/components/ui/button";
import { Outlet, useRouter } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Plus, Shield, ShoppingBag, User } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsCallerAdmin } from "../hooks/useQueries";

export default function Layout() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: isAdmin } = useIsCallerAdmin();
  const router = useRouter();
  const currentPath = router.state.location.pathname;
  const isLoginPage = currentPath === "/login";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {!isLoginPage && (
        <header className="sticky top-0 z-50 bg-primary shadow-md">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link
              to="/"
              data-ocid="nav.link"
              className="flex items-center gap-2"
            >
              <img
                src="/assets/generated/hamder-bazar-logo-transparent.dim_120x120.png"
                alt="Hamder Bazar"
                className="w-8 h-8 object-contain bg-white rounded-full p-0.5"
              />
              <span className="font-display font-bold text-lg text-primary-foreground tracking-tight">
                Hamder Bazar
              </span>
            </Link>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link to="/admin" data-ocid="nav.admin_link">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-primary-foreground hover:bg-white/20 h-9 w-9"
                  >
                    <Shield className="w-5 h-5" />
                  </Button>
                </Link>
              )}
              <Link to="/sell" data-ocid="nav.sell_link">
                <Button
                  size="sm"
                  className="bg-white text-primary hover:bg-white/90 font-semibold gap-1.5 rounded-full px-3"
                >
                  <Plus className="w-4 h-4" />
                  Sell
                </Button>
              </Link>
              <Link
                to={isAuthenticated ? "/profile" : "/login"}
                data-ocid="nav.profile_link"
              >
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-primary-foreground hover:bg-white/20 h-9 w-9"
                >
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </header>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isLoginPage && (
        <footer className="bg-muted border-t border-border py-4 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Hamder Bazar. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      )}
    </div>
  );
}
