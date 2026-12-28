import { copy } from "@/lib/copy/id";
import type { PublicWish } from "@/templates/types";

type Props = { wishes: PublicWish[]; className?: string; itemClassName?: string };

export function WishList({ wishes, className = "", itemClassName = "" }: Props) {
  if (wishes.length === 0) return <p className="opacity-80">{copy.invitation.wishEmpty}</p>;
  return (
    <ul className={className}>
      {wishes.map((wish) => (
        <li key={wish.id} className={`break-words ${itemClassName}`}>
          <p className="whitespace-pre-line">{wish.message}</p>
          <p className="mt-1 font-bold text-(--inv-accent)">{wish.name}</p>
        </li>
      ))}
    </ul>
  );
}
