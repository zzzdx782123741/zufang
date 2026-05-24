import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { SiteHeader } from "@/components/SiteHeader";
import { listings } from "@/domain/fixtures";
import { submitRoutes } from "@/domain/navigation";

export default function Page() {
  return (
    <main className="page">
      <SiteHeader />
      <section className="hero">
        <p className="eyebrow">转租 / 过渡月租 / 城中村公寓</p>
        <h1>北京真实租赁撮合</h1>
        <p className="heroCopy">先验证真实房源、费用透明和人工审核，再扩大平台能力。</p>
        <div className="buttonRow">
          <Link className="primaryButton" href="/listings">
            我要找房
          </Link>
          <Link className="secondaryButton" href="/submit">
            我要发布房源
          </Link>
        </div>
      </section>
      <section className="trustStrip" aria-label="平台边界">
        <span>费用透明</span>
        <span>主体透明</span>
        <span>人工审核</span>
        <span>不做日租</span>
        <span>不代收大额押金租金</span>
      </section>
      <section className="section">
        <div className="sectionHeader">
          <h2>三类房源入口</h2>
          <Link className="textLink" href="/submit">
            查看材料要求
          </Link>
        </div>
        <div className="grid3">
          {submitRoutes.map((route) => (
            <Link className="infoCard" key={route.href} href={route.href}>
              <h3>{route.label}</h3>
              <p>{route.description}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="sectionHeader">
          <h2>最新可租房源</h2>
          <Link className="textLink" href="/listings">
            全部房源
          </Link>
        </div>
        <div className="listingGrid">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>
    </main>
  );
}
