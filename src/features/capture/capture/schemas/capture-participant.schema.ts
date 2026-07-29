import { z } from "zod";

const MAX_CAPTURE_PARTICIPANTS = 50;

const participantUserIdsSchema = z.preprocess(
  (value) => {
    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter(
        (userId): userId is string =>
          typeof userId === "string" && userId.trim().length > 0,
      )
      .map((userId) => userId.trim())
      .slice(0, MAX_CAPTURE_PARTICIPANTS);
  },
  z.array(z.string()),
);

export { MAX_CAPTURE_PARTICIPANTS, participantUserIdsSchema };
