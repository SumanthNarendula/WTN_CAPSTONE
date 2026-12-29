/**
 * Higher-Order Component that conditionally renders a loading indicator
 * while `isLoading` is true, otherwise renders the wrapped component.
 */
function withLoading(WrappedComponent, loadingMessage = 'Loading student data...') {
  function WithLoading({ isLoading, ...restProps }) {
    if (isLoading) {
      return (
        <div className="spinner-box" role="status" aria-live="polite">
          <div className="spinner" />
          <span>{loadingMessage}</span>
        </div>
      );
    }

    return <WrappedComponent {...restProps} />;
  }

  const name = WrappedComponent.displayName || WrappedComponent.name || 'Component';
  WithLoading.displayName = `withLoading(${name})`;
  return WithLoading;
}

export default withLoading;
