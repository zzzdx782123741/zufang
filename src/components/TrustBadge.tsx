import { verificationLabel } from "@/domain/labels";
import type { VerificationLevel } from "@/domain/types";

interface TrustBadgeProps {
  level: VerificationLevel;
}

export function TrustBadge({ level }: TrustBadgeProps) {
  const verified = level !== "L0";

  return <span className={verified ? "badge badgeOk" : "badge badgeMuted"}>{verificationLabel(level)}</span>;
}
