import Link from "next/link";

interface ActionPanelProps {
  listingId?: string;
}

export function ActionPanel({ listingId }: ActionPanelProps) {
  const href = listingId ? `/tenant-intent?listing=${listingId}` : "/tenant-intent";

  return (
    <aside className="actionPanel">
      <p>运营会先确认房源状态，再联系你安排下一步。</p>
      <Link className="primaryButton" href={href}>
        提交意向 / 预约看房
      </Link>
    </aside>
  );
}
