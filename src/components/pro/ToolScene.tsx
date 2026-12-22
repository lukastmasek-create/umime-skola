import Image from "next/image";
import { ProIcon } from "./ProIcon";

export function ToolScene({ name }: { name: string }) {
  return (
    <span className="ps-art" aria-hidden="true">
      <Image src={`/home/pro-scenes/${name}.webp`} fill alt="" unoptimized />
      <span className="ps-medal"><ProIcon name={name} className="ps-symbol" /></span>
    </span>
  );
}
