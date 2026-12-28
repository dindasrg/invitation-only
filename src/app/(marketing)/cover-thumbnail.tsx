import { ViewTransition } from "react";
import { copy } from "@/lib/copy/id";
import { fixtures } from "@/templates/fixtures";
import type { TemplateDefinition } from "@/templates/types";

/**
 * The template's real cover, drawn at phone size (390 × 780) and scaled to the
 * width available. Purely a picture: not focusable or read aloud.
 */
export async function CoverThumbnail({ template }: { template: TemplateDefinition }) {
  const { Cover } = await template.load();

  return (
    <ViewTransition name={`cover-${template.id}`} share="morph" default="none">
      <div aria-hidden inert className="@container relative aspect-[1/2] overflow-hidden shadow-raised">
        {/* tan(atan2()) turns "container width ÷ 390px" into a plain number. */}
        <div className="absolute top-0 left-0 h-[780px] w-[390px] origin-top-left [transform:scale(tan(atan2(100cqw,390px)))]">
          <Cover invitation={fixtures.lengkap.invitation} guest={{ name: copy.catalogue.sampleGuest, maxPax: 2 }} />
        </div>
      </div>
    </ViewTransition>
  );
}
