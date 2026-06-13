import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

type AuthCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ eyebrow, title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md border-slate-800 bg-slate-900/90 shadow-glow backdrop-blur">
      <CardContent className="p-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-400">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
        </div>
        {children}
        {footer ? <div className="mt-6 border-t pt-4">{footer}</div> : null}
      </CardContent>
    </Card>
  );
}
