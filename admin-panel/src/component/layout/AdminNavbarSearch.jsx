import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import { Search, ArrowRight, X } from "@/component/common/icons";
import { Input, Card } from "@/component/common";
import { filterPages } from "@/config/navigation";

export default function AdminNavbarSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const results = useMemo(() => {
    return query.trim() ? filterPages(query, 8) : [];
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavigate = (path) => {
    setQuery("");
    setIsOpen(false);
    router.push(path);
  };

  return (
    <div ref={containerRef} className="relative w-48 sm:w-72 md:w-80">
      <Input
        type="text"
        value={query}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          setIsOpen(Boolean(val.trim()));
        }}
        placeholder="Search module, users, hotels..."
        startIcon={<Search size={15} />}
        endIcon={
          query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setIsOpen(false);
              }}
              className="text-text-muted hover:text-text-primary"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          ) : null
        }
        className="!py-1.5 !bg-surface-subtle"
      />

      {isOpen && (
        <Card
          padding="none"
          className="absolute left-0 right-0 mt-2 z-50 shadow-xl overflow-hidden max-h-80 overflow-y-auto"
        >
          {results.length === 0 ? (
            <div className="px-4 py-3 text-xs text-text-muted text-center">
              No matching pages found
            </div>
          ) : (
            results.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 hover:bg-brand-primary-subdued transition text-left border-b border-border-subtle last:border-b-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {Icon && <Icon size={15} className="text-brand-primary shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">{item.title}</p>
                      <p className="text-xs text-text-muted truncate">{item.module}</p>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-text-muted shrink-0" />
                </button>
              );
            })
          )}
        </Card>
      )}
    </div>
  );
}
