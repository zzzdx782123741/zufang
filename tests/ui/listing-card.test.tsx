import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListingCard } from "@/components/ListingCard";
import { listings } from "@/domain/fixtures";

describe("ListingCard", () => {
  it("展示房源卡片必须包含费用、主体、验真和更新时间", () => {
    render(<ListingCard listing={listings[0]} />);

    expect(screen.getByText("回龙观合租主卧个人转租")).toBeInTheDocument();
    expect(screen.getByText("当前承租人")).toBeInTheDocument();
    expect(screen.getByText("验真 L2")).toBeInTheDocument();
    expect(screen.getByText("月租 3600 元")).toBeInTheDocument();
    expect(screen.getByText(/更新/)).toBeInTheDocument();
  });
});
