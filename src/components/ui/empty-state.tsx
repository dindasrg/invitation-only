type EmptyStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="border-y border-line py-10">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-prose text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
