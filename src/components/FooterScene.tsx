import Image from "next/image";

// This companion to the header panorama also works before hydration.
export function FooterScene() {
  return (
    <picture className="sf-scene" aria-hidden="true">
      <source media="(width < 640px)" srcSet="/brand/footer-lake-mobile.webp" />
      <Image src="/brand/footer-lake.webp" alt="" fill unoptimized />
    </picture>
  );
}
