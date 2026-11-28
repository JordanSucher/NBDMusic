import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/lib/auth"
import { isAdminEmail } from "@/lib/admin"

// Gate every /admin/* page server-side. The admin API routes enforce this
// too; this just keeps non-admins from seeing broken admin screens.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect("/login")
  }

  if (!isAdminEmail(session.user.email)) {
    return (
      <div className="container">
        <h1>Not authorized</h1>
        <p>This page is only available to admins.</p>
      </div>
    )
  }

  return <>{children}</>
}
