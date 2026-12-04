import InterviewSetup from "@/components/InterviewSetup";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getResumesByUserId } from "@/lib/resume.server";

const Page = async ({ searchParams }: RouteParams) => {
  const user = await getCurrentUser();
  const { mode } = await searchParams;
  const resumes = user ? await getResumesByUserId(user.id) : [];

  return (
    <InterviewSetup
      userName={user?.name ?? ""}
      userId={user?.id}
      resumes={resumes}
      initialSelection={mode}
      profile={{
        targetRole: user?.targetRole,
        experienceLevel: user?.experienceLevel,
        defaultResumeId: user?.defaultResumeId,
      }}
    />
  );
};

export default Page;
