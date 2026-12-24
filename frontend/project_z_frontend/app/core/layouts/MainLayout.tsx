import { Outlet, useLocation } from "react-router";
import { ScrollToTopButton } from "~/shared/ui/ScrollToTopButton/ScrollToTopButton";
import { Footer } from "~/widgets/Footer";
import { Header } from "~/widgets/Header";


// Pages that fit exactly one screen (no page scroll) - the footer would only force a scroll.
const FULL_SCREEN_PATHS = ["/wheel"];

const MainLayout = () => {
  const { pathname } = useLocation();
  const fullScreen = FULL_SCREEN_PATHS.some(path => isPathMatch(pathname, path));

  return (
    <div className={`app font-industrial flex flex-col ${fullScreen ? "min-h-screen lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:fixed lg:inset-0" : "min-h-screen"}`}>
      <Header />
      <main className={`flex-1 ${fullScreen ? "lg:flex lg:min-h-0 lg:flex-col lg:overflow-hidden" : ""}`}>
        <Outlet />
      </main>
      {!fullScreen && <Footer />}
    </div>
  );
};

export default MainLayout;

const isPathMatch = (pathname: string, targetPath: string): boolean =>
  pathname === targetPath || pathname.startsWith(`${targetPath}/`);
