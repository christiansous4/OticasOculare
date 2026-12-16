import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Erro capturado pelo ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[280px] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E0D9] rounded-sm p-6 text-center space-y-4">
            <AlertCircle className="w-7 h-7 text-[#991B1B] mx-auto" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#141413]">
                Ocorreu uma falha ao carregar
              </h2>
              <p className="mt-2 text-sm text-[#5C5B57] leading-relaxed">
                Verifique sua conexão ou tente recarregar esta área.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onReset?.();
              }}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
