import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[3D/UI Boundary]', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="w-full h-full flex items-center justify-center bg-[#F4EEE5] text-[#6C6258] p-8 text-center rounded-3xl">
            <div>
              <p className="font-editorial text-2xl text-[#2C2621] mb-2">NBAR APPARELS Showroom</p>
              <p className="text-sm">Interactive 3D view encountered an issue. Explore our full collection below.</p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
