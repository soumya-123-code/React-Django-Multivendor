import Input from '../ui/Input'
import IconButton from '../ui/IconButton'
import Select from '../ui/Select'
import Button from '../ui/Button'

export default function FilterBar({
  query,
  onQueryChange,
  onSearch,
  searchPlaceholder = 'Search…',
  filters = [],
  values = {},
  onFilterChange,
  onClear,
  onRefresh,
  actions,
}) {
  return (
    <div className="nest-toolbar" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <form
        onSubmit={(e) => { e.preventDefault(); onSearch?.(query) }}
        style={{ position: 'relative', flex: '1 1 280px', maxWidth: 420 }}
      >
        <Input
          value={query || ''}
          onChange={(e) => onQueryChange?.(e.target.value)}
          placeholder={searchPlaceholder}
          icon="fa-search"
          style={{ paddingRight: 110 }}
        />
        {query ? (
          <button
            type="button"
            title="Clear"
            onClick={() => { onQueryChange?.(''); onClear?.() }}
            style={{
              position: 'absolute', right: 54, top: '50%', transform: 'translateY(-50%)',
              background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--nest-muted)', padding: 6,
            }}
          >
            <i className="fas fa-times" />
          </button>
        ) : null}
        <button
          type="submit"
          aria-label="Search"
          title="Search"
          style={{
            position: 'absolute', right: 6, top: 6, bottom: 6,
            width: 40, borderRadius: 8, border: 0, cursor: 'pointer',
            background: 'linear-gradient(180deg, var(--nest-green) 0%, var(--nest-green-dark) 100%)',
            color: '#fff', fontSize: 14, fontWeight: 700,
            boxShadow: '0 2px 6px rgba(59,183,126,0.35)',
          }}
        >
          <i className="fas fa-arrow-right" />
        </button>
      </form>

      {filters.map((f) => (
        <div key={f.key} style={{ flex: '0 0 auto', minWidth: 160 }}>
          <Select
            value={values?.[f.key]}
            options={f.options}
            placeholder={f.placeholder || `All ${f.label || f.key}`}
            onChange={(e) => onFilterChange?.(f.key, e.target.value)}
          />
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
        {onRefresh ? <IconButton icon="fa-rotate" title="Refresh" variant="ghost" onClick={onRefresh} /> : null}
        {actions}
      </div>
    </div>
  )
}
