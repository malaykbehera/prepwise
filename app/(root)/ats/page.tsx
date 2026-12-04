import AtsTracker from "@/components/AtsTracker";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getAtsReportsByUserId, getResumesByUserId } from "@/lib/resume.server";

const Page = async () => {
  const user = await getCurrentUser();

  const [resumes, reports] = user
    ? await Promise.all([
        getResumesByUserId(user.id),
        getAtsReportsByUserId(user.id),
      ])
    : [[], []];

  return <AtsTracker resumes={resumes} reports={reports} />;
};

export default Page;
