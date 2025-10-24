import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// Debug logs (you can remove later)
console.log("NEXTAUTH_SECRET:", process.env.NEXTAUTH_SECRET);
console.log("API URL:", process.env.NEXT_PUBLIC_API_URL);

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          // Fetch all users from your MockAPI register endpoint
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register`);

          if (!res.ok) {
            console.error("Failed to fetch users:", res.status);
            return null;
          }

          const users = await res.json();
          console.log("Fetched users count:", users.length);

          // Find a matching user
          const user = users.find(
            (u) =>
              u.email?.trim().toLowerCase() === credentials.email?.trim().toLowerCase() &&
              String(u.password) === String(credentials.password)
          );

          if (user) {
            console.log("✅ Login successful for:", user.email);
            // Ensure the user object has a role
            return {
              id: user.id,
              name: user.name || user.email,
              email: user.email,
              role: user.role || "student", // Default to student if not set
            };
          }

          console.warn("❌ Invalid email or password");
          return null;
        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    // Add role to the JWT
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.name = user.name;
        token.email = user.email;
      }
      return token;
    },

    // Add role to the session
    async session({ session, token }) {
      session.user.role = token.role;
      session.user.name = token.name;
      session.user.email = token.email;
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
