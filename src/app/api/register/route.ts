import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/lib/db"

const USERNAME_PATTERN = /^[A-Za-z0-9_-]{2,30}$/

export async function POST(request: NextRequest) {
  try {
    const { email: rawEmail, username: rawUsername, password, displayName, bio, url } = await request.json()
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : rawEmail
    const username = typeof rawUsername === "string" ? rawUsername.trim() : rawUsername

    // Validate input
    if (!email || !username || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Usernames appear in URLs (/user/[username]), so keep them URL-safe
    if (typeof username !== "string" || !USERNAME_PATTERN.test(username)) {
      return NextResponse.json(
        { error: "Username must be 2-30 characters: letters, numbers, _ or -" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: "insensitive" } },
          { username: { equals: username, mode: "insensitive" } }
        ]
      }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email or username already exists" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user
    const user = await db.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        name: displayName || null,
        bio: bio || null,
        url: url || null,
      },
    })

    return NextResponse.json(
      { message: "User created successfully", userId: user.id },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
