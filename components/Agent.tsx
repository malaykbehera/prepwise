"use client";

import Image from "next/image";
import { toast } from "sonner";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { vapi } from "@/lib/vapi.sdk";
import { formatQuestions, getInterviewer } from "@/constants";
import { createFeedback } from "@/lib/actions/general.action";

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

// Vapi reports a normal hang-up as an "error" too; those are not worth showing.
const isNormalCallEnd = (text: string) =>
  /meeting has ended|ejected|call.?ended|customer-ended|assistant-ended/i.test(text);

const describeCallError = (error: unknown): string => {
  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "object" && error !== null
        ? JSON.stringify(error)
        : String(error ?? "");

  if (/NotAllowedError|permission|denied/i.test(text)) {
    return "Microphone access is blocked. Allow microphone access in your browser's address bar, then press Call again.";
  }
  if (/NotFoundError|no.*(microphone|audio input|device)/i.test(text)) {
    return "No microphone was found. Connect a microphone and try again.";
  }
  if (/network|fetch|offline|timeout/i.test(text)) {
    return "The call couldn't connect. Check your internet connection and try again.";
  }
  if (/401|403|unauthorized|key/i.test(text)) {
    return "The voice service isn't configured correctly. Please contact support.";
  }
  return "The call dropped unexpectedly. Please press Call to try again.";
};

const Agent = ({
  userName,
  userId,
  interviewId,
  feedbackId,
  type,
  questions,
  category,
  mode,
  stages,
  candidateProfile,
}: AgentProps) => {
  const router = useRouter();
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastMessage, setLastMessage] = useState<string>("");
  const [generatingFeedback, setGeneratingFeedback] = useState(false);

  // Guards against generating feedback twice when late transcripts arrive after the call ends.
  const finishHandled = useRef(false);
  const statusRef = useRef(callStatus);
  statusRef.current = callStatus;

  useEffect(() => {
    const onCallStart = () => setCallStatus(CallStatus.ACTIVE);
    const onCallEnd = () => setCallStatus(CallStatus.FINISHED);

    const onMessage = (message: Message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        setMessages((prev) => [...prev, { role: message.role, content: message.transcript }]);
      }
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);

    const onError = (error: unknown) => {
      const raw =
        error instanceof Error ? error.message : JSON.stringify(error ?? "");
      if (isNormalCallEnd(raw)) return;

      console.error("Voice call error:", error);
      toast.error(describeCallError(error));

      // A failure while connecting would otherwise leave the button stuck on "…".
      if (statusRef.current === CallStatus.CONNECTING) {
        setCallStatus(CallStatus.INACTIVE);
      }
    };

    vapi.on("call-start", onCallStart);
    vapi.on("call-end", onCallEnd);
    vapi.on("message", onMessage);
    vapi.on("speech-start", onSpeechStart);
    vapi.on("speech-end", onSpeechEnd);
    vapi.on("error", onError);

    return () => {
      vapi.off("call-start", onCallStart);
      vapi.off("call-end", onCallEnd);
      vapi.off("message", onMessage);
      vapi.off("speech-start", onSpeechStart);
      vapi.off("speech-end", onSpeechEnd);
      vapi.off("error", onError);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      setLastMessage(messages[messages.length - 1].content);
    }
  }, [messages]);

  useEffect(() => {
    if (callStatus !== CallStatus.FINISHED || finishHandled.current) return;
    finishHandled.current = true;

    if (type === "generate") {
      toast.success("Your interview is being prepared. It will appear on your dashboard shortly.");
      router.push("/");
      return;
    }

    const answered = messages.some((m) => m.role === "user" && m.content.trim());
    if (!answered) {
      toast.info(
        "The interview ended before you answered any questions, so there's no feedback yet. Press Call to start again."
      );
      finishHandled.current = false;
      setMessages([]);
      setLastMessage("");
      setCallStatus(CallStatus.INACTIVE);
      return;
    }

    const generate = async () => {
      setGeneratingFeedback(true);
      try {
        const { success, feedbackId: id } = await createFeedback({
          interviewId: interviewId!,
          userId: userId!,
          transcript: messages,
          feedbackId,
        });

        if (success && id) {
          router.push(`/interview/${interviewId}/feedback`);
          return;
        }
        throw new Error("Feedback was not saved");
      } catch (error) {
        console.error("Feedback generation failed:", error);
        setGeneratingFeedback(false);
        toast.error(
          "We couldn't generate feedback for this interview. Please try the interview again in a few minutes."
        );
        router.push("/");
      }
    };

    generate();
  }, [callStatus, messages, feedbackId, interviewId, router, type, userId]);

  const handleCall = async () => {
    finishHandled.current = false;
    setMessages([]);
    setLastMessage("");
    setCallStatus(CallStatus.CONNECTING);

    try {
      if (type === "generate") {
        await vapi.start(process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID!, {
          variableValues: {
            username: userName,
            userid: userId,
          },
        });
      } else {
        const assistant = getInterviewer({
          category,
          mode,
          candidateName: userName,
          candidateProfile,
        });

        await vapi.start(assistant, {
          variableValues: {
            questions: formatQuestions(questions, stages),
            username: userName,
          },
        });
      }
    } catch (error) {
      console.error("Could not start call:", error);
      toast.error(describeCallError(error));
      setCallStatus(CallStatus.INACTIVE);
    }
  };

  const handleDisconnect = () => {
    setCallStatus(CallStatus.FINISHED);
    vapi.stop();
  };

  return (
    <>
      <div className="call-view">
        {/* AI Interviewer Card */}
        <div className="card-interviewer">
          <div className="avatar">
            <Image
              src="/ai-avatar.png"
              alt="profile-image"
              width={65}
              height={54}
              className="object-cover"
            />
            {isSpeaking && <span className="animate-speak" />}
          </div>
          <h3>AI Interviewer</h3>
        </div>

        {/* User Profile Card */}
        <div className="card-border">
          <div className="card-content">
            <Image
              src="/user-avatar.png"
              alt="profile-image"
              width={539}
              height={539}
              className="rounded-full object-cover size-[120px]"
            />
            <h3>{userName}</h3>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="transcript-border">
          <div className="transcript">
            <p
              key={lastMessage}
              className={cn(
                "transition-opacity duration-500 opacity-0",
                "animate-fadeIn opacity-100"
              )}
            >
              {lastMessage}
            </p>
          </div>
        </div>
      )}

      <div className="w-full flex justify-center">
        {generatingFeedback ? (
          <p className="flex items-center gap-2 text-light-100" role="status">
            <LoaderCircle className="size-5 animate-spin text-cerulean-300" aria-hidden />
            Analyzing your answers and preparing feedback…
          </p>
        ) : callStatus !== CallStatus.ACTIVE ? (
          <button
            className="relative btn-call"
            onClick={handleCall}
            disabled={callStatus === CallStatus.CONNECTING}
            aria-busy={callStatus === CallStatus.CONNECTING}
          >
            <span
              className={cn(
                "absolute animate-ping rounded-full opacity-75",
                callStatus !== CallStatus.CONNECTING && "hidden"
              )}
            />

            <span className="relative">
              {callStatus === CallStatus.CONNECTING ? "Connecting…" : "Call"}
            </span>
          </button>
        ) : (
          <button className="btn-disconnect" onClick={handleDisconnect}>
            End
          </button>
        )}
      </div>
    </>
  );
};

export default Agent;
