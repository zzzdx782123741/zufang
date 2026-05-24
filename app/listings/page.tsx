import { ListingCard } from "@/components/ListingCard";
import { SiteHeader } from "@/components/SiteHeader";
import { listings } from "@/domain/fixtures";

const filters = ["区域", "预算", "类型", "租期", "验真", "入住日期"];

export default function ListingsPage() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="pageHeader">
        <p className="eyebrow">公开房源</p>
        <h1>找房</h1>
        <p>只展示已授权公开的房源信息。运营会先确认状态，再安排下一步。</p>
      </section>
      <section className="filterBar" aria-label="筛选">
        {filters.map((filter) => (
          <button key={filter} type="button">
            {filter}
          </button>
        ))}
      </section>
      <section className="listingGrid">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </section>
    </main>
  );
}
