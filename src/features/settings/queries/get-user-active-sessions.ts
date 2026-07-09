import { auth, ListSessions } from "@/lib/auth/auth";
import { extractErrorCode } from "@/lib/errors/extract-error-code";
import { headers } from "next/headers";

const SESSION_NOT_FRESH = "SESSION_NOT_FRESH";
const SESSION_NOT_FRESH_MESSAGE = "Session is not fresh";

type UserActiveSessions  =
  | {
      sessions: ListSessions;
      status: "fresh-required";
    }
  | {
      errorCode: string;
      sessions: ListSessions;
      status: "error";
    }
  | {
      sessions: ListSessions;
      status: "success";
    };
    
const isFreshSessionError = (errorCode: string) =>
  errorCode === SESSION_NOT_FRESH || errorCode === SESSION_NOT_FRESH_MESSAGE;

const getUserActiveSessions = async (): Promise<UserActiveSessions > => {
  try {
    const sessions = await auth.api.listSessions({
      headers: await headers(),
    });
    
    return { sessions, status: "success"}
  } catch (error: unknown) {
    const errorCode = extractErrorCode(error)
    
    if (isFreshSessionError(errorCode)) {
      return {
        status: "fresh-required",
        sessions: []
      }
    }

    return {
      status: "error",
      errorCode,
      sessions: []
    }
  }

};

export { getUserActiveSessions, type UserActiveSessions }