import React from 'react';

const LoadingSkeleton = ({ rows = 3 }) => (
    <div className="skeleton-list" role="status" aria-label="Loading">
        {Array.from({ length: rows }, (_, index) => (
            <div className="skeleton-row" key={index} aria-hidden="true">
                <div className="skeleton-avatar" />
                <div className="skeleton-lines"><span /><span /></div>
            </div>
        ))}
    </div>
);

export default LoadingSkeleton;
