import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description: string;
  eyebrow?: string;
  action?: ReactNode;
  titleLevel?: 1 | 2;
};

export default function PageHeader({
  title,
  description,
  eyebrow,
  action,
  titleLevel = 1,
}: PageHeaderProps) {
  const Title = titleLevel === 1 ? "h1" : "h2";

  return (
    <header className="page-header">
      <div className="page-header-copy">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <Title className="page-title">{title}</Title>
        <p className="page-description">{description}</p>
      </div>
      {action}
    </header>
  );
}
