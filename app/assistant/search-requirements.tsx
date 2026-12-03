import type { SearchBundlesInput } from "../../mcp/catalog";

const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
  roundingMode: "floor",
});
const regions = new Intl.DisplayNames("en-GB", { type: "region" });

function pieceRequirement({ exactQuantity, minQuantity, maxQuantity }: SearchBundlesInput) {
  const exact = exactQuantity ?? (minQuantity === maxQuantity ? minQuantity : undefined);
  if (exact !== undefined) return `${exact} ${exact === 1 ? "piece" : "pieces"}`;
  if (minQuantity !== undefined && maxQuantity !== undefined) return `${minQuantity}–${maxQuantity} pieces`;
  if (minQuantity !== undefined) return `At least ${minQuantity} ${minQuantity === 1 ? "piece" : "pieces"}`;
  if (maxQuantity !== undefined) return `Up to ${maxQuantity} ${maxQuantity === 1 ? "piece" : "pieces"}`;
}

export function SearchRequirements({ brief }: { brief: SearchBundlesInput }) {
  const { grade, shipTo, unitMax, totalMax, bundleType } = brief;
  const requirements = [
    shipTo && `Ships to ${shipTo === "GB" ? "the UK" : regions.of(shipTo) ?? shipTo}`,
    grade && (grade.startsWith("New ") ? grade : `Grade ${grade}`),
    pieceRequirement(brief),
    unitMax !== undefined && `Up to ${pounds.format(unitMax)} per piece`,
    totalMax !== undefined && `Up to ${pounds.format(totalMax)} total`,
    bundleType && `${bundleType} listings`,
  ].filter((requirement) => typeof requirement === "string");

  if (!requirements.length) return null;

  return (
    <div className="fleek-assistant-requirements">
      <p>Active requirements</p>
      <ul aria-label="Active requirements">
        {requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
      </ul>
    </div>
  );
}
