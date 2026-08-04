import Image from "next/image";
import ShoeGraphic from "@/components/ShoeGraphic";
import { getProductMedia, type Product } from "@/lib/products";

export default function CartThumbnail({ product }: { product: Product }) {
  const slide = getProductMedia(product)[0];

  if (slide.type === "image") {
    return (
      <div className="relative h-full w-full">
        <Image src={slide.src} alt="" fill sizes="96px" className="object-cover" />
      </div>
    );
  }

  if (slide.type === "video") {
    return (
      <video
        src={slide.src}
        muted
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
      />
    );
  }

  return <ShoeGraphic accent={slide.value} className="h-full w-full" />;
}
