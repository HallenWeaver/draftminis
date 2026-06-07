import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { siteConfig } from "./site-config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [Google],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    signIn({ user }) {
      if (!siteConfig.adminEmail) {
        console.warn("ADMIN_EMAIL not set; denying all sign-ins.");
        return false;
      }
      return user.email?.toLowerCase() === siteConfig.adminEmail.toLowerCase();
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.email) {
    return null;
  }
  if (
    session.user.email.toLowerCase() !== siteConfig.adminEmail.toLowerCase()
  ) {
    return null;
  }
  return session;
}
