import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <p className="font-display text-base font-semibold">{title}</p>
      {description ? (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message }: { message?: string }) {
  return (
    <div className="panel px-6 py-10 text-center">
      <p className="font-display text-base font-semibold">Something went wrong.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {message ?? "Please try again in a moment."}
      </p>
    </div>
  );
}
