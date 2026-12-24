import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface AuthCardProps {
  title: string
  description: string
  error?: string
  children: ReactNode
}

/** The frame around the sign-in screens. */
export function AuthCard({ title, description, error, children }: AuthCardProps) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <Card className="w-full max-w-md border-slate-700 bg-slate-800/50">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2">
            <div aria-hidden="true" className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold">J</span>
            </div>
            <CardTitle className="text-2xl text-white">{title}</CardTitle>
          </div>
          <CardDescription className="text-slate-400">{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert className="bg-red-500/10 border-red-500/40">
              <AlertCircle className="h-4 w-4 !text-red-300" />
              <AlertDescription className="text-red-300 ml-2">{error}</AlertDescription>
            </Alert>
          )}
          {children}
        </CardContent>
      </Card>
    </main>
  )
}
