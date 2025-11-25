'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'

export function Header() {
  const { data: session } = useSession()

  return (
    <header className="header">
      <div className="header-content">
        <Link href="/" className="logo">
          Calendar App
        </Link>

        <nav className="nav">
          {session ? (
            <div className="user-info">
              <span>{session.user.name}</span>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => signOut({ callbackUrl: '/login' })}
              >
                ログアウト
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-secondary btn-sm">
                ログイン
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                新規登録
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}


