import Link from "next/link";
import { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/actions/auth.action";
import { getResumesByUserId } from "@/lib/resume.server";
import Resumemodal from "@/components/Modals/Resumemodal";
import NavLinks from "@/components/NavLinks";
import Logo from "@/components/Logo";

const Layout = async ({ children }: { children: ReactNode }) => {
  const currentuser = await getCurrentUser();
  if (!currentuser) redirect("/sign-in");

  const resumes = await getResumesByUserId(currentuser.id);

  return (
    <div className="root-layout">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="app-header">
        <Link href="/" className="flex items-center rounded-lg" aria-label="PrepWise home">
          <Logo size={34} />
        </Link>
        <NavLinks />
        <Resumemodal userId={currentuser.id} resumes={resumes} />
      </header>

      <main id="main-content" className="flex flex-col gap-12">
        {children}
      </main>
    </div>
  );
};

export default Layout;
