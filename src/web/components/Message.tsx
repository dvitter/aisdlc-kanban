import { CircleAlert, Info } from "lucide-react";
import type { ReactNode } from "react";

type Props = { tone: "error" | "info"; title: string; children?: ReactNode };

export function Message({ tone, title, children }: Props) {
  const Icon = tone === "error" ? CircleAlert : Info;
  return (
    <div
      className={`message ${tone}`}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" />
      <div>
        <p className="message-title">{title}</p>
        {children}
      </div>
    </div>
  );
}
