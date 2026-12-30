import { Component, type ErrorInfo, type ReactNode } from 'react';
import { playSfx } from '../lib/sound';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Something went wrong in the arcade.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Arcade ErrorBoundary caught:', error, info);
  }

  private handleReload = () => {
    playSfx('click');
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center p-6">
          <div className="arcade-card max-w-lg w-full p-8 text-center">
            <h1 className="font-pixel text-lg text-[#FF5D73] mb-4">Game Over!</h1>
            <p className="text-sm text-[#CBD5F5] leading-relaxed mb-6">
              Our arcade cabinet hit an unexpected glitch. Hit retry to reload your progress safely.
            </p>
            <p className="text-xs font-mono text-[#94A3B8] bg-[#0B0D17] border border-[#2C3761] p-3 mb-6 break-words text-left">
              {this.state.message.slice(0, 220)}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="arcade-btn px-6 py-3 bg-[#FFD166] text-[#0B0D17] font-semibold text-sm cursor-pointer"
            >
              Restart Arcade
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
