import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/apiClient";
import { Icon } from "@/components/ui/Icon";
import { ICONS } from "@/constants/icons";
import styles from "./GlobalSearch.module.css";

export interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  path: string;
}

export interface SearchGroup {
  type: string;
  label: string;
  hits: SearchHit[];
}

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;

export function GlobalSearch() {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setQ(input.trim()), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [input]);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["global-search", q],
    queryFn: () => api.get<{ query: string; groups: SearchGroup[] }>("/api/v1/admin/search", { q }),
    enabled: q.length >= MIN_CHARS,
    staleTime: 15_000,
  });

  const groups = q.length >= MIN_CHARS ? data?.groups ?? [] : [];
  const flat = useMemo(() => groups.flatMap((g) => g.hits), [groups]);

  useEffect(() => setActive(0), [q]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function go(hit: SearchHit) {
    setOpen(false);
    setInput("");
    navigate(hit.path);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!flat.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = flat[active];
      if (hit) go(hit);
    }
  }

  const showPanel = open && input.trim().length > 0;
  let index = -1;

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <label className={styles.search}>
        <Icon paths={ICONS.search as string[]} size={14} />
        <input
          type="search"
          value={input}
          maxLength={60}
          placeholder="Search order, SKU, rider…"
          aria-label="Global search"
          aria-expanded={showPanel}
          aria-controls="global-search-results"
          role="combobox"
          aria-autocomplete="list"
          onChange={(e) => {
            setInput(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
      </label>

      {showPanel ? (
        <div className={styles.panel} id="global-search-results" role="listbox">
          {input.trim().length < MIN_CHARS ? (
            <div className={styles.note}>Type at least {MIN_CHARS} characters</div>
          ) : isError ? (
            <div className={styles.note}>Search failed. Try again.</div>
          ) : isFetching && !groups.length ? (
            <div className={styles.note}>Searching…</div>
          ) : !groups.length ? (
            <div className={styles.note}>No results for “{q}”</div>
          ) : (
            groups.map((group) => (
              <div key={group.type} className={styles.group}>
                <div className={styles.groupLabel}>{group.label}</div>
                {group.hits.map((hit) => {
                  index += 1;
                  const i = index;
                  return (
                    <button
                      key={`${group.type}-${hit.id}`}
                      type="button"
                      role="option"
                      aria-selected={i === active}
                      className={styles.hit}
                      data-active={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(hit)}
                    >
                      <span className={styles.hitTitle}>{hit.title}</span>
                      {hit.subtitle ? <span className={styles.hitSub}>{hit.subtitle}</span> : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
