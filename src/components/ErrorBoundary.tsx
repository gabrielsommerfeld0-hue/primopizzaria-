import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erro capturado pela aplicação:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#111111] text-[#F5F5F2] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#181818] border border-white/10 rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold mb-3">
              Algo saiu do esperado
            </h1>
            <p className="text-sm text-[#A9A9A5] mb-6 leading-relaxed">
              Não foi possível carregar esta parte da página agora. Recarregue para
              tentar novamente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
