import { Component, type ErrorInfo, type ReactNode } from "react"
import { IconAlertTriangle, IconRotate } from "./Icons"

interface Props {
  children: ReactNode
  fallbackTitle?: string
  fallbackMessage?: string
  onReset?: () => void
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an unhandled rendering error:", error, errorInfo)
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) {
      this.props.onReset()
    }
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6">
          <div
            className="max-w-md w-full rounded-2xl p-8 text-center"
            style={{
              background: "#0d1526",
              border: "1px solid rgba(239,68,68,0.25)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            }}
          >
            <div
              className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{
                background: "rgba(239,68,68,0.12)",
                color: "#ef4444",
                border: "1px solid rgba(239,68,68,0.25)",
              }}
            >
              <IconAlertTriangle size={28} />
            </div>
            <h3 className="font-display font-700 text-lg text-white mb-2">
              {this.props.fallbackTitle || "Unable to display this view"}
            </h3>
            <p className="text-xs font-body text-slate-400 mb-6 leading-relaxed">
              {this.props.fallbackMessage ||
                "A temporary issue occurred while rendering this view. Your records in the database remain completely intact."}
            </p>
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-600 font-display text-white transition-all hover:opacity-90 cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
                boxShadow: "0 4px 14px rgba(14,165,233,0.3)",
              }}
            >
              <IconRotate size={14} /> Try Again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
