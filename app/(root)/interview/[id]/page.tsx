import Image from "next/image";
import { redirect } from "next/navigation";

import Agent from "@/components/Agent";
import { getRandomInterviewCover } from "@/lib/utils";

import {
  canViewInterview,
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/interview.server";
import { getCurrentUser } from "@/lib/actions/auth.action";
import DisplayTechIcons from "@/components/DisplayTechIcons";
import { describeCandidate } from "@/lib/profile";

const InterviewDetails = async ({ params }: RouteParams) => {
  const { id } = await params;

  // The user is already cached from the layout, so all three reads effectively run in parallel.
  const interviewPromise = getInterviewById(id);
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const [interview, feedback] = await Promise.all([
    interviewPromise,
    getFeedbackByInterviewId(id, user.id),
  ]);
  if (!interview || !canViewInterview(interview, user.id)) redirect("/");

  return (
    <>
      <div className="flex flex-row gap-4 justify-between">
        <div className="flex flex-row gap-4 items-center max-sm:flex-col">
          <div className="flex flex-row gap-4 items-center">
            <Image
              src={getRandomInterviewCover()}
              alt="cover-image"
              width={40}
              height={40}
              className="rounded-full object-cover size-[40px]"
            />
            <h3 className="capitalize">{interview.role} Interview</h3>
          </div>

          <DisplayTechIcons techStack={interview.techstack} />
        </div>

        <p className="bg-dark-200 border border-cerulean-100/40 text-cerulean-300 px-4 py-2 rounded-lg h-fit capitalize">
          {interview.type}
        </p>
      </div>

      {interview.stages && interview.stages.length > 0 && (
        <ol className="stage-track" aria-label="Interview stages">
          {interview.stages.map((stage, i) => (
            <li key={stage.title} className="stage-pill">
              <span className="stage-index">{i + 1}</span>
              {stage.title}
              <span className="text-light-400">· {stage.questions.length}</span>
            </li>
          ))}
        </ol>
      )}

      <Agent
        userName={user.name}
        userId={user.id}
        interviewId={id}
        type="interview"
        questions={interview.questions}
        feedbackId={feedback?.id}
        category={interview.category}
        mode={interview.mode}
        stages={interview.stages}
        candidateProfile={describeCandidate(user)}
      />
    </>
  );
};

export default InterviewDetails;
