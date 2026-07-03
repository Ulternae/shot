"use server"

import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { headers } from "next/headers"
import { cache } from "react"

const getUserProviders = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() })

  const accounts = await prisma.account.findMany({
    where: {
      userId: session?.user.id
    },
    select: {
      providerId: true
    }
  })

  return accounts.map((c) => c.providerId)
})

export { getUserProviders }