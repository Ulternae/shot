import "server-only";

import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";

const getCurrentSession = async () => {
  return auth.api.getSession({
    headers: await headers(),
  });
};

export { getCurrentSession };
