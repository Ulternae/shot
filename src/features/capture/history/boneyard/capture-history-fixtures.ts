import type {
  CaptureHistoryDetail,
  CaptureHistoryPageData,
} from "@/features/capture/history/types/capture-history.types";

const CAPTURE_HISTORY_FIXTURE_DATE = new Date("2026-07-15T21:23:00.000Z");

const CAPTURE_HISTORY_PUBLIC_IDS = [
  "cap_8101bacde9e8fa6d12c1d59cd57726b3",
  "cap_92506cc7c14eaeb907de851c6fda75fc",
  "cap_0b3e62f17de774cfafb02d6cf33b64d3",
  "cap_f63ed040564e1cc4e5fcb65119e02279",
  "cap_5749953e41b1093549e16d148c581f9e",
  "cap_bb4baa0840e9e540a2010562762a30f6",
  "cap_bf3d274d0c90918867dcadded74429c8",
  "cap_badb5252719da9f24cf8ec3c6c39d826",
  "cap_56d859962566af5144f09230ac63007d",
  "cap_fd48c744048ee1196279e95cf86131ae",
];

const captureHistoryPageFixture: CaptureHistoryPageData = {
  captures: Array.from({ length: 10 }, (_, index) => ({
    capturedAt: new Date(CAPTURE_HISTORY_FIXTURE_DATE.getTime() - index * 60_000),
    description: null,
    eventCount: index === 3 ? 3 : 0,
    formattedLocation: "Ubaté, Cundinamarca, Colombia",
    participantCount: 1,
    publicId: CAPTURE_HISTORY_PUBLIC_IDS[index],
    user: {
      email: "ulternae@gmail.com",
      name: "Ulternae",
    },
  })),
  memberId: null,
  members: [
    {
      email: "ulternae@gmail.com",
      id: "fixture-user-1",
      image: null,
      name: "Ulternae",
    },
  ],
  pagination: {
    page: 1,
    pageSize: 10,
    totalItems: 16,
    totalPages: 2,
  },
  search: "",
};

const captureHistoryDetailFixture: CaptureHistoryDetail = {
  capturedAt: CAPTURE_HISTORY_FIXTURE_DATE,
  clientProofHash: "5d98668e28a49a71950ce2e7e727268e",
  clientSha256Original: "39d0959aaffbefc709a17a4ecb8619d4909656b9b33b6d5d922e8",
  description: null,
  device: {
    name: "Fixture device",
    platform: "web",
  },
  events: [
    {
      actorUser: {
        email: "ulternae@gmail.com",
        name: "Ulternae",
      },
      createdAt: CAPTURE_HISTORY_FIXTURE_DATE,
      eventHash: "b7d15f40311d4b8d8ad211390df65966",
      eventType: "created_local",
      id: "fixture-event-1",
      prevEventHash: null,
    },
  ],
  fileSize: 26_624,
  formattedLocation: "Ubaté, Cundinamarca, Colombia",
  gpsAccuracyM: 88,
  latitude: 5.022815,
  longitude: -73.995958,
  mimeType: "image/jpeg",
  participants: [
    {
      email: "ulternae@gmail.com",
      id: "fixture-user-1",
      image: null,
      name: "Ulternae",
    },
  ],
  publicId: "cap_92506cc7c14eaeb907de851c6fda75fc",
  sealedAt: CAPTURE_HISTORY_FIXTURE_DATE,
  serverProofHash: "74538a88cf4715035f27e96e238af399",
  serverSha256Original: "39d0959aaffbefc709a17a4ecb8619d4909656b9b33b6d5d922e8",
  syncedAt: CAPTURE_HISTORY_FIXTURE_DATE,
  tags: [],
  user: {
    email: "ulternae@gmail.com",
    name: "Ulternae",
  },
};

const CAPTURE_HISTORY_IMAGE_FIXTURE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 900'%3E%3Crect width='1600' height='900' fill='%23262626'/%3E%3C/svg%3E";

export {
  CAPTURE_HISTORY_IMAGE_FIXTURE,
  captureHistoryDetailFixture,
  captureHistoryPageFixture,
};
