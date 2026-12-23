type FeedbackMessageProps = {
  tone: "error" | "success";
  children: string;
};

export default function FeedbackMessage({
  tone,
  children,
}: FeedbackMessageProps) {
  const isError = tone === "error";

  return (
    <p
      role={isError ? "alert" : "status"}
      className={`feedback-message feedback-message-${tone}`}
    >
      {children}
    </p>
  );
}
