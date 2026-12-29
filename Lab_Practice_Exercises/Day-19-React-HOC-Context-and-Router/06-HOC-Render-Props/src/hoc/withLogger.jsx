import { useEffect, useRef } from 'react';

/**
 * Higher-Order Component that logs mount, unmount, prop updates,
 * and render count for any wrapped component.
 */
function withLogger(WrappedComponent, customName) {
  const componentName =
    customName || WrappedComponent.displayName || WrappedComponent.name || 'Component';

  function WithLogger(props) {
    const { onLog, ...restProps } = props;
    const renderCountRef = useRef(0);
    const prevPropsRef = useRef(null);

    renderCountRef.current += 1;

    useEffect(() => {
      onLog?.(`[withLogger:${componentName}] Mounted (render #${renderCountRef.current})`);
      return () => {
        onLog?.(`[withLogger:${componentName}] Unmounted`);
      };
    }, [onLog]);

    useEffect(() => {
      if (prevPropsRef.current !== null) {
        const changedKeys = Object.keys(restProps).filter(
          (key) => restProps[key] !== prevPropsRef.current[key]
        );
        if (changedKeys.length > 0) {
          onLog?.(
            `[withLogger:${componentName}] Prop(s) updated: ${changedKeys.join(', ')} (render #${renderCountRef.current})`
          );
        }
      }
      prevPropsRef.current = restProps;
    });

    return (
      <div>
        <div className="hoc-badge-strip">
          <span>HOC: withLogger({componentName})</span>
          <span>Renders: #{renderCountRef.current}</span>
        </div>
        <WrappedComponent {...restProps} />
      </div>
    );
  }

  WithLogger.displayName = `withLogger(${componentName})`;
  return WithLogger;
}

export default withLogger;
