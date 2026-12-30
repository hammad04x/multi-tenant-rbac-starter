import Link from "next/link";
import { useState, useRef, useEffect, useCallback } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { MoreVertical, ChevronLeft, ChevronRight } from "../icons";
import ActionModal from "./ActionModal";
import Button from "../buttons/Button";
import Badge from "../badges/Badge";
import Input from "../input/Input";
import Card from "../cards/Card";

export default function CommonTable({
  columns,
  data = [],
  onRowClick,
  emptyState,
  loading = false,
  pagination,
  hidePagination = false,
  defaultPageSize = 5,
  pageSizeOptions = [5, 10, 20, 50],
  onPageChange,
  onPageSizeChange,
}) {
  const scrollRef = useRef(null);
  const [hasRightOverflow, setHasRightOverflow] = useState(false);
  const [openModal, setOpenModal] = useState({ index: null, rect: null });

  // Client-side pagination fallback when controlled pagination isn't passed
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);

  const isControlled = Boolean(pagination && typeof pagination === "object");
  const totalItems = isControlled ? pagination.totalItems : data.length;
  const pageSize = isControlled ? pagination.pageSize : internalPageSize;
  const pageNo = isControlled ? pagination.pageNo : internalPage;
  const totalPages = isControlled
    ? pagination.totalPages
    : Math.max(1, Math.ceil(totalItems / pageSize));

  const visibleData = isControlled
    ? data
    : hidePagination
      ? data
      : data.slice((pageNo - 1) * pageSize, pageNo * pageSize);

  const isEmpty = !visibleData || visibleData.length === 0;

  const checkOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setHasRightOverflow(el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  }, []);

  useEffect(() => {
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [checkOverflow, visibleData]);

  const handlePageChange = (newPage) => {
    setOpenModal({ index: null, rect: null });
    if (onPageChange) onPageChange(newPage);
    else setInternalPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    setOpenModal({ index: null, rect: null });
    if (onPageSizeChange) onPageSizeChange(newSize);
    else {
      setInternalPageSize(newSize);
      setInternalPage(1);
    }
  };

  const getPageWindow = () => {
    if (isEmpty || totalPages <= 1) return [1];
    const pages = [];
    let start = Math.max(1, pageNo - 2);
    let end = Math.min(totalPages, pageNo + 2);
    if (pageNo <= 3) end = Math.min(5, totalPages);
    if (pageNo >= totalPages - 2) start = Math.max(1, totalPages - 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages.length > 0 ? pages : [1];
  };

  const toggleModal = (index, event) => {
    event.stopPropagation();
    if (openModal.index === index) {
      setOpenModal({ index: null, rect: null });
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      setOpenModal({ index, rect });
    }
  };

  const renderCell = (col, row, rowIndex) => {
    if (col.render) return col.render(row, rowIndex);

    const val = row[col.key];
    if (col.type === "status") {
      return <Badge status={val} />;
    }

    if (col.type === "link" && col.href) {
      const href = typeof col.href === "function" ? col.href(row) : col.href;
      return (
        <Link href={href} className="text-brand-accent hover:underline font-medium">
          {val}
        </Link>
      );
    }

    if (col.type === "action" || col.type === "actions") {
      const actions = typeof col.actions === "function" ? col.actions(row) : col.actions || [];
      if (actions.length === 0) {
        return <span className="text-text-muted">—</span>;
      }
      return (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => toggleModal(rowIndex, e)}
            aria-label="Row actions"
          >
            <MoreVertical size={16} className="text-text-muted" />
          </Button>
          {openModal.index === rowIndex && (
            <ActionModal
              close={() => setOpenModal({ index: null, rect: null })}
              buttonRect={openModal.rect}
              actions={actions}
              row={row}
            />
          )}
        </div>
      );
    }

    return val ?? "-";
  };

  return (
    <Card padding="none" className="overflow-hidden">
      <div ref={scrollRef} onScroll={checkOverflow} className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-brand-primary-subdued border-b border-border-default">
              {columns.map((col, idx) => {
                const isAction = col.type === "action" || col.type === "actions";
                return (
                  <th
                    key={idx}
                    className={`px-4 py-3 text-[13px] font-medium text-brand-primary whitespace-nowrap ${
                      col.align === "right" || isAction
                        ? "text-right"
                        : col.align === "center"
                          ? "text-center"
                          : "text-left"
                    } ${
                      isAction
                        ? `sticky right-0 z-10 bg-brand-primary-subdued ${
                            hasRightOverflow ? "shadow-[-6px_0_10px_-6px_var(--color-surface-overlay)]" : ""
                          }`
                        : ""
                    }`}
                  >
                    {col.label}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-border-subtle text-sm text-text-secondary">
            {loading ? (
              Array.from({ length: 5 }).map((_, rIdx) => (
                <tr key={rIdx}>
                  {columns.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-3.5">
                      <Skeleton height={18} />
                    </td>
                  ))}
                </tr>
              ))
            ) : isEmpty ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-text-muted">
                  {emptyState || "No records found."}
                </td>
              </tr>
            ) : (
              visibleData.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  onClick={() => onRowClick?.(row)}
                  className={`group bg-surface-elevated hover:bg-brand-primary-subdued/40 transition-colors ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((col, colIndex) => {
                    const isAction = col.type === "action" || col.type === "actions";
                    return (
                      <td
                        key={colIndex}
                        className={`px-4 py-3 whitespace-nowrap ${
                          col.align === "right" || isAction
                            ? "text-right"
                            : col.align === "center"
                              ? "text-center"
                              : "text-left"
                        } ${
                          isAction
                            ? `sticky right-0 z-10 bg-surface-elevated group-hover:bg-brand-primary-subdued/40 transition-colors ${
                                hasRightOverflow
                                  ? "shadow-[-6px_0_10px_-6px_var(--color-surface-overlay)]"
                                  : ""
                              }`
                            : ""
                        }`}
                      >
                        {renderCell(col, row, rowIndex)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!hidePagination && !loading && totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border-subtle bg-surface-elevated text-xs text-text-muted">
          <div>
            Showing{" "}
            <span className="font-semibold text-text-primary">
              {(pageNo - 1) * pageSize + 1}–{Math.min(pageNo * pageSize, totalItems)}
            </span>{" "}
            of <span className="font-semibold text-text-primary">{totalItems}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap">Per page</span>
              <div className="w-20">
                <Input
                  type="select"
                  value={pageSize}
                  onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  options={pageSizeOptions.map((s) => ({ value: s, label: String(s) }))}
                  className="!py-1.5 !text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="xs"
                disabled={pageNo <= 1}
                onClick={() => handlePageChange(pageNo - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
              </Button>

              {getPageWindow().map((p) => (
                <Button
                  key={p}
                  variant={p === pageNo ? "primary" : "outline"}
                  size="xs"
                  text={String(p)}
                  onClick={() => handlePageChange(p)}
                />
              ))}

              <Button
                variant="outline"
                size="xs"
                disabled={pageNo >= totalPages}
                onClick={() => handlePageChange(pageNo + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
