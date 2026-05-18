import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Landing from "@/pages/Landing";
import PassengerLogin from "@/pages/login/PassengerLogin";
import AuthorityLogin from "@/pages/login/AuthorityLogin";
import CaptainLogin from "@/pages/login/CaptainLogin";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login/passenger" element={<PassengerLogin />} />
        <Route path="/login/authority" element={<AuthorityLogin />} />
        <Route path="/login/captain" element={<CaptainLogin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster richColors position="top-right" />
    </>
  );
}
