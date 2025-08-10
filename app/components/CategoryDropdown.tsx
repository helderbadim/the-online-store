import { useEffect, useRef, useState } from "react";

export default function CategoryDropdown({
                                             all,
                                             selected,
                                             onChange,
                                             label = "Categories",
                                         }: {
    all: string[];
    selected: string[];
    onChange: (next: string[]) => void;
    label?: string;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // fechar ao clicar fora
    useEffect(() => {
        function handle(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", handle);
        return () => document.removeEventListener("mousedown", handle);
    }, []);

    // fechar com ESC
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const toggle = (slug: string) => {
        const has = selected.includes(slug);
        const next = has
            ? selected.filter((s) => s !== slug)
            : Array.from(new Set([...selected, slug]));
        onChange(next);
    };

    return (
        <div className="catdd" ref={ref}>
            <button
                type="button"
                className="catdd__button"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
            >
                <span>{label}</span>
                {selected.length > 0 ? <span>({selected.length})</span> : null}
                <span aria-hidden>▾</span>
            </button>

            {open && (
                <div className="catdd__menu" role="listbox" tabIndex={-1}>
                    <ul className="catdd__list">
                        {all.map((c) => {
                            const slug = String(c);
                            const checked = selected.includes(slug);
                            return (
                                <li key={slug} className="catdd__item">
                                    <label className="catdd__option">
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggle(slug)}
                                        />
                                        <span>{slug.replace(/-/g, " ")}</span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="catdd__footer">
                        <button type="button" className="catdd__clear" onClick={() => onChange([])}>
                            Limpar
                        </button>
                        <button type="button" className="catdd__close" onClick={() => setOpen(false)}>
                            Fechar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
