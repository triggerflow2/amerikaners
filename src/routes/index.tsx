import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/home/Hero";
import { Ticker } from "@/components/home/Ticker";
import { PartnerBand } from "@/components/home/PartnerBand";
import { Notices } from "@/components/home/Notices";
import { LatestNews } from "@/components/home/LatestNews";
import { Connect } from "@/components/home/Connect";
import { SiteFooter } from "@/components/home/SiteFooter";

const title = "Amerikaners — South Africa's Resource for Resettlement in America";
const description =
  "Amerikaners is an official referring partner for the U.S. Refugee Admissions Program. Free access, official notices, latest news and community channels for South Africans.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="bg-navy-deep">
      <Hero />
      <Ticker />
      <PartnerBand />
      <Notices />
      <LatestNews />
      <Connect />
      <SiteFooter />
    </main>
  );
}
