interface AdminFeedbackBannerProps {
  feedback: { type: 'success' | 'error'; text: string } | null;
}

export function AdminFeedbackBanner({ feedback }: AdminFeedbackBannerProps) {
  if (!feedback) return null;

  const isError = feedback.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`p-gutter-md border font-body text-body-sm ${
        isError
          ? 'bg-error-container text-on-error-container border-error'
          : 'bg-success-container text-on-success-container border-success'
      }`}
    >
      {feedback.text}
    </div>
  );
}
