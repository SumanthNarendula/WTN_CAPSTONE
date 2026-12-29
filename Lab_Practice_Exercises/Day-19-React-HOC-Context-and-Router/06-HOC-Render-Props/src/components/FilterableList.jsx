import { useState } from 'react';

/**
 * Generic Render Props Component that handles search/filtering logic
 * and passes filtered items to `children(filteredItems)`.
 */
function FilterableList({ items, filterFn, placeholder = 'Filter items...', children }) {
  const [query, setQuery] = useState('');

  const filteredItems = items.filter((item) => filterFn(item, query));

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <input
          type="text"
          className="filter-input"
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span className="meta">
          Matched <strong>{filteredItems.length}</strong> of {items.length}
        </span>
      </div>
      {children(filteredItems, query)}
    </div>
  );
}

export default FilterableList;
