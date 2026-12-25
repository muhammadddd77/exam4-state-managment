import { ListFilter, Search } from 'lucide-react';

type Props = {
  params: URLSearchParams;
  change: (name: string, value: string) => void;
  hasFilters: boolean;
  clearFilters: () => void;
  showFilters: boolean;
  setShowFilters: (show: boolean) => void;
};

export function Toolbar({ params, change, hasFilters, clearFilters, showFilters, setShowFilters }: Props) {
  const view = params.get('view') || 'list';
  const hasSort = view === 'list' || view === 'table' || view === 'timeline';

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    change('search', String(form.get('search')).trim());
  }

  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-line px-6 py-2.5 text-sm">
      <form onSubmit={search} className="relative">
        <Search size={16} className="absolute top-2.5 left-3 text-muted" />
        <input
          key={params.get('search')}
          name="search"
          defaultValue={params.get('search') || ''}
          placeholder="Найти и нажать Enter"
          aria-label="Поиск"
          className="input mt-0 h-9 w-64 pl-9"
        />
      </form>

      <button
        onClick={() => setShowFilters(!showFilters)}
        aria-expanded={showFilters}
        className="item w-auto border border-line"
      >
        <ListFilter size={16} />
        Фильтры
      </button>
      {hasFilters && <button onClick={clearFilters} className="link cursor-pointer">Сбросить всё</button>}

      <div className="ml-auto flex items-center gap-2">
        {view === 'list' && (
          <select
            aria-label="Группы"
            value={params.get('group_by') || 'state'}
            onChange={(event) => change('group_by', event.target.value)}
            className="input mt-0 h-9 w-auto px-2"
          >
            <option value="state">По статусу</option>
            <option value="priority">По приоритету</option>
            <option value="assignee">По исполнителю</option>
            <option value="none">Без групп</option>
          </select>
        )}
        {hasSort && (
          <>
            <select
              aria-label="Сортировка"
              value={params.get('sort_by') || 'created_at'}
              onChange={(event) => change('sort_by', event.target.value)}
              className="input mt-0 h-9 w-auto px-2"
            >
              <option value="created_at">Дата создания</option>
              <option value="updated_at">Дата изменения</option>
              <option value="priority">Приоритет</option>
              <option value="due_date">Срок</option>
              <option value="sort_order">Порядок на доске</option>
            </select>
            <select
              aria-label="Направление"
              value={params.get('order') || 'asc'}
              onChange={(event) => change('order', event.target.value)}
              className="input mt-0 h-9 w-auto px-2"
            >
              <option value="asc">По возрастанию</option>
              <option value="desc">По убыванию</option>
            </select>
          </>
        )}
      </div>
    </div>
  );
}
