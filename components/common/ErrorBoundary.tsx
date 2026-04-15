import React, { Component, ErrorInfo, ReactNode } from 'react';
import Card from './Card';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMsg: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMsg: ""
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMsg: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-2xl mx-auto mt-20">
            <Card title="⚠️ Oops! Something went wrong.">
                <div className="p-4 bg-red-50 text-red-700 rounded-md mb-4 border border-red-200">
                    <p className="font-semibold mb-2">The application encountered a calculation error.</p>
                    <p className="text-sm">This is often caused by invalid input data, such as negative loan terms or missing required fields. Please refresh the page to continue. If you are importing a scenario, there may be an issue with the JSON file format.</p>
                    {this.state.errorMsg && (
                        <p className="text-xs mt-4 font-mono bg-white p-2 rounded border border-red-100 overflow-x-auto">
                            Technical Details: {this.state.errorMsg}
                        </p>
                    )}
                </div>
                <button 
                    onClick={() => {
                        this.setState({ hasError: false, errorMsg: "" });
                        window.location.reload();
                    }}
                    className="w-full p-3 bg-red-600 text-white rounded-md font-bold hover:bg-red-700 transition"
                >
                    Reload Dashboard
                </button>
            </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
