import { useApp } from "../lib/store";
import AuthScreen from "./AuthScreen";
import Navbar from "./Navbar";
import Footer from "./Footer";
import LingoBot from "./LingoBot";

export default function Shell({ children }) {
  const { ready, user } = useApp();

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="animate-pulse text-3xl">🦉</div>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-8">{children}</main>
      <Footer />
      <LingoBot />
    </div>
  );
}
