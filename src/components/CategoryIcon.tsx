import {
  Droplets,
  Flame,
  Gift,
  Headphones,
  Lamp,
  Package,
  Shirt,
  ShoppingBag,
  Sparkles,
  Trees,
  Watch,
} from "lucide-react";

export function CategoryIcon({
  name,
  className = "h-7 w-7 stroke-[1.4]",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Gift":
      return <Gift className={className} />;
    case "Trees":
      return <Trees className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Droplets":
      return <Droplets className={className} />;
    case "Shirt":
      return <Shirt className={className} />;
    case "ShoppingBag":
      return <ShoppingBag className={className} />;
    case "Lamp":
      return <Lamp className={className} />;
    case "Headphones":
      return <Headphones className={className} />;
    case "Watch":
      return <Watch className={className} />;
    case "Flame":
      return <Flame className={className} />;
    default:
      return <Package className={className} />;
  }
}
