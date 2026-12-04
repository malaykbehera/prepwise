import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import {
  canViewInterview,
  getFeedbackByInterviewId,
  getInterviewById,
} from "@/lib/interview.server";
import { Button } from "@/components/ui/button";
import { ScoreBar, ScoreRing } from "@/components/Score";
import { getCurrentUser } from "@/lib/actions/auth.action";

const Feedback = async ({ params }: RouteParams) => {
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
  if (!feedback) redirect(`/interview/${id}`);

  return (
    <section className="section-feedback">
      <div className="panel items-center text-center">
        <span className="eyebrow">{interview.type} interview feedback</span>
        <h1 className="text-4xl font-semibold max-sm:text-3xl">
          <span className="capitalize">{interview.role}</span> Interview
        </h1>

        <ScoreRing score={feedback?.totalScore ?? 0} label="Overall impression" />

        <div className="flex flex-row flex-wrap justify-center gap-5">
          {/* Overall Impression */}
          <div className="flex flex-row gap-2 items-center">
            <Image src="/star.svg" width={22} height={22} alt="" />
            <p>
              Overall Impression:{" "}
              <span className="text-neon-100 font-bold">
                {feedback?.totalScore}
              </span>
              /100
            </p>
          </div>

          {/* Date */}
          <div className="flex flex-row gap-2 items-center">
            <Image src="/calendar.svg" width={22} height={22} alt="" />
            <p>
              {feedback?.createdAt
                ? dayjs(feedback.createdAt).format("MMM D, YYYY h:mm A")
                : "N/A"}
            </p>
          </div>
        </div>

        <p className="max-w-3xl">{feedback?.finalAssessment}</p>
      </div>

      {/* Interview Breakdown */}
      <div className="flex flex-col gap-4">
        <h2>Breakdown of the Interview</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {feedback?.categoryScores?.map((category, index) => (
            <article key={index} className="category-card">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-base font-semibold">
                  {index + 1}. {category.name}
                </h3>
                <span className="font-bold text-white">
                  {category.score}
                  <span className="text-xs font-normal text-light-400">/100</span>
                </span>
              </div>
              <ScoreBar score={category.score} label={`${category.name} score`} />
              <p className="text-base">{category.comment}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="category-card">
          <h3 className="text-xl">Strengths</h3>
          <ul className="flex flex-col gap-2 text-base">
            {feedback?.strengths?.map((strength, index) => (
              <li key={index}>{strength}</li>
            ))}
          </ul>
        </div>

        <div className="category-card">
          <h3 className="text-xl">Areas for Improvement</h3>
          <ul className="flex flex-col gap-2 text-base">
            {feedback?.areasForImprovement?.map((area, index) => (
              <li key={index}>{area}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="buttons">
        <Button className="btn-secondary flex-1">
          <Link href="/" className="flex w-full justify-center">
            <p className="text-sm font-semibold text-light-100 text-center">
              Back to dashboard
            </p>
          </Link>
        </Button>

        <Button className="btn-primary flex-1">
          <Link
            href={`/interview/${id}`}
            className="flex w-full justify-center"
          >
            <p className="text-sm font-semibold text-white text-center">
              Retake Interview
            </p>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default Feedback;
