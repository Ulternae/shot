import { renderBones, type ResponsiveBones } from "boneyard-js";
import captureHistoryPageBonesJson from "@/features/capture/history/bones/capture-history-page.bones.json";
import { CAPTURE_HISTORY_BONE_COLOR } from "./capture-history-skeleton.constants";

const captureHistoryPageBones = captureHistoryPageBonesJson as ResponsiveBones;

const breakpointVariants = [
  { breakpoint: 375, className: "sm:hidden" },
  { breakpoint: 640, className: "hidden sm:block md:hidden" },
  { breakpoint: 768, className: "hidden md:block lg:hidden" },
  { breakpoint: 1024, className: "hidden lg:block xl:hidden" },
  { breakpoint: 1280, className: "hidden xl:block 2xl:hidden" },
  { breakpoint: 1536, className: "hidden 2xl:block" },
] as const;

const CaptureHistoryPageSkeleton = () => (
  <div
    className="mx-auto w-full min-w-0 max-w-full xl:max-w-6xl"
    aria-hidden="true"
  >
    {breakpointVariants.map(({ breakpoint, className }) => {
      const skeleton = captureHistoryPageBones.breakpoints[breakpoint];

      return skeleton ? (
        <div
          key={breakpoint}
          className={className}
          dangerouslySetInnerHTML={{
            __html: renderBones(skeleton, CAPTURE_HISTORY_BONE_COLOR),
          }}
        />
      ) : null;
    })}
  </div>
);

export { CaptureHistoryPageSkeleton };
