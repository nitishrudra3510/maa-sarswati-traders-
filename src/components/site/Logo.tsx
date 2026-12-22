import Image from "next/image";
import Link from "next/link";
import { company } from "@/config/company";
import { cn } from "@/lib/cn";

export function Logo({ round = false, tagline = false, className }: { round?: boolean; tagline?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex min-w-0 items-center gap-3 no-underline", className)}>
      <Image
        src="/logo.jpg"
        alt=""
        width={54}
        height={54}
        priority
        className={cn("size-[46px] flex-none object-cover sm:size-[54px]", round && "rounded-full")}
      />
      <span className="min-w-0">
        <span className="block text-[19px] leading-[1.15] font-bold sm:text-[21px]">{company.name}</span>
        {tagline && <span className="hidden text-[15px] text-muted min-[900px]:block">{company.tagline}</span>}
      </span>
    </Link>
  );
}
