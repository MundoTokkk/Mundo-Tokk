import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#8FD8FF] p-4">
          <div className="w-full max-w-md rounded-[30px] border-[5px] border-[#2D232E] bg-[#FFFDF7] p-7 text-center text-[#2D232E] shadow-[0_12px_0_rgba(45,35,46,0.3)]">
            <h2 className="text-2xl font-black">¡Ups! Algo salió mal</h2>
            <p className="mt-2 text-sm font-semibold text-[#2D232E]/75">
              Probá recargar el juego. Tu progreso guardado está seguro.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cartoon-btn mt-5 w-full cursor-pointer rounded-2xl bg-[#FFD60A] py-3 text-base font-black text-[#2D232E]"
            >
              Recargar juego
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
