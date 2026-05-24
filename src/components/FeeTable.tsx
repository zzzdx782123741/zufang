import type { Listing } from "@/domain/types";

interface FeeTableProps {
  listing: Listing;
}

export function FeeTable({ listing }: FeeTableProps) {
  const rows = [
    ["月租", `${listing.monthlyRent} 元`],
    ["押金", `${listing.depositAmount} 元`],
    ["付款方式", listing.paymentSchedule],
    ["服务费/中介费", listing.serviceFee],
    ["水电网费", listing.utilityFeeRule],
    ["管理费", listing.managementFee],
    ["其他费用", listing.otherFees]
  ];

  return (
    <section className="section">
      <h2>费用清单</h2>
      <dl className="feeTable">
        {rows.map(([label, value]) => (
          <div key={label} className="feeRow">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
