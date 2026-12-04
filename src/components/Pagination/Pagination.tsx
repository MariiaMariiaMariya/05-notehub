import ReactPaginateImport from 'react-paginate';
import css from './Pagination.module.css';

type PaginateComponent = typeof ReactPaginateImport;

const paginateExport = ReactPaginateImport as
  | PaginateComponent
  | { default: PaginateComponent };

const ReactPaginate =
  typeof paginateExport === 'function'
    ? paginateExport
    : paginateExport.default;

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  onPageChange,
}: PaginationProps) {
  function handlePageChange({ selected }: { selected: number }) {
    onPageChange(selected + 1);
  }

  return (
    <nav aria-label="Notes pagination">
      <ReactPaginate
        pageCount={totalPages}
        forcePage={page - 1}
        onPageChange={handlePageChange}
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        previousLabel="←"
        nextLabel="→"
        breakLabel="…"
        containerClassName={css.pagination}
        activeClassName={css.active}
        disabledClassName={css.disabled}
      />
    </nav>
  );
}