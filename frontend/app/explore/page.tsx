import type { Metadata } from "next";
import Explorer from "./Explorer";

export const metadata: Metadata = {
  title: "Explore the estate",
  description:
    "Explore the twelve buildings of Kallyanpur Housing Estate and inspect each floor from the front.",
};
export default function ExplorePage() {
  return <Explorer />;
}
