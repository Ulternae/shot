"use client";

import { Skeleton } from "boneyard-js/react";
import { CaptureHistoryDetailFixture } from "./capture-history-detail.fixture";
import { CaptureHistoryImageFixture } from "./capture-history-image.fixture";
import { CaptureHistoryPageFixture } from "./capture-history-page.fixture";

const pageFixture = <CaptureHistoryPageFixture />;
const detailFixture = <CaptureHistoryDetailFixture />;
const imageFixture = <CaptureHistoryImageFixture />;

const CaptureHistoryBoneyardCatalog = () => (
  <main className="grid gap-12 bg-background py-8">
    <section className="md:ml-60">
      <Skeleton
        name="capture-history-page"
        loading={false}
        fixture={pageFixture}
        select="viewport"
        className="mx-auto w-full min-w-0 max-w-full xl:max-w-6xl"
      >
        {pageFixture}
      </Skeleton>
    </section>

    <section className="ml-auto grid w-full gap-12 px-6 sm:max-w-xl lg:max-w-2xl">
      <Skeleton
        name="capture-history-detail"
        loading={false}
        fixture={detailFixture}
        select="viewport"
        className="min-h-0 flex-1"
      >
        {detailFixture}
      </Skeleton>

      <Skeleton
        name="capture-history-image"
        loading={false}
        fixture={imageFixture}
        select="viewport"
      >
        {imageFixture}
      </Skeleton>
    </section>
  </main>
);

export { CaptureHistoryBoneyardCatalog };
