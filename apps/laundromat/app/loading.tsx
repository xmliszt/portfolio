import { BrandLoader } from "@/components/custom/brand-loader/brand-loader";

export default function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <BrandLoader tone="dark" />
    </div>
  );
}
