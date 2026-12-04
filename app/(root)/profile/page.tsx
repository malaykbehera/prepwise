import { redirect } from "next/navigation";

import ProfileForm from "@/components/ProfileForm";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getResumesByUserId } from "@/lib/resume.server";

const ProfilePage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const resumes = await getResumesByUserId(user.id);

  return <ProfileForm user={user} resumes={resumes} />;
};

export default ProfilePage;
