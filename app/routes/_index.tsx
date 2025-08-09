import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, Link, useSearchParams, useNavigate } from "react-router";

import Header from "~/components/Header";

type Product = {
    id: number;
    title: string;
    price: number;
    thumbnail: string;
};
type ProductsResponse = {
    products: Product[];
    total: number;
    skip: number;
    limit: number;
};

export async function loader({ request }: LoaderFunctionArgs) {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 9);
    const sort = url.searchParams.get("sort");

    // categorias dinâmicas (mantém o teu código como já tinhas)
    let allCategories: string[] = [];
    try {
        const catsRes = await fetch("https://dummyjson.com/products/categories");
        if (catsRes.ok) {
            const raw = await catsRes.json();
            allCategories = Array.isArray(raw)
                ? raw.map((x: any) => (typeof x === "string" ? x : x?.slug ?? x?.name ?? String(x))).filter(Boolean)
                : [];
        }
    } catch {
        allCategories = [];
    }

    const categories = url.searchParams.getAll("category");

    let products: Product[] = [];
    let total = 0;

    if (categories.length > 0) {
        // multi-categorias → já fazes client-side paging
        const results = await Promise.all(
            categories.map(async (c) => {
                const r = await fetch(`https://dummyjson.com/products/category/${encodeURIComponent(c)}?limit=100&skip=0`);
                if (!r.ok) return { products: [], total: 0 } as ProductsResponse;
                return (await r.json()) as ProductsResponse;
            })
        );
        const map = new Map<number, Product>();
        for (const r of results) for (const p of r.products) map.set(p.id, p);
        products = Array.from(map.values());
        total = products.length;
    } else {
        // SEM categorias:
        // - se houver sort → buscar TUDO (até 100) e paginar no cliente
        // - se não houver sort → podes continuar a usar paginação server-side
        if (sort) {
            const res = await fetch(`https://dummyjson.com/products?limit=100&skip=0`);
            if (!res.ok) throw new Response("Failed to fetch products", { status: 500 });
            const data: ProductsResponse = await res.json();
            products = data.products;
            total = data.total;
        } else {
            const skip = (page - 1) * limit;
            const res = await fetch(`https://dummyjson.com/products?limit=${limit}&skip=${skip}`);
            if (!res.ok) throw new Response("Failed to fetch products", { status: 500 });
            const data: ProductsResponse = await res.json();
            products = data.products;
            total = data.total;
        }
    }

    // ordenar no cliente (se houver sort)
    if (sort) {
        const desc = sort.startsWith("-");
        const key = desc ? sort.slice(1) : sort;
        products.sort((a: any, b: any) => {
            const av = a[key], bv = b[key];
            if (av < bv) return desc ? 1 : -1;
            if (av > bv) return desc ? -1 : 1;
            return 0;
        });
    }

    // usar paginação no cliente quando:
    // - há multi-categorias OU
    // - há sort (porque nesse caso buscámos a lista toda)
    const useClientPaging = categories.length > 0 || !!sort;
    const start = (page - 1) * limit;
    const pageProducts = useClientPaging ? products.slice(start, start + limit) : products;

    return json({
        products: pageProducts,
        total,
        page,
        limit,
        categories,
        allCategories,
        sort,
    });
}


export default function Index() {
    const { products, total, page, limit, categories, allCategories, sort } =
        useLoaderData<typeof loader>();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const pages = Math.ceil(total / limit);

    return (
        <>
            <Header />

            <main className="main">
                <div className="main__content">
                    <div className="main__content__filters">
                        <div className="main__content__filters__header">
                            <div>
                                <select
                                    className="main__content__filters__header__categories__button"
                                    value={sort ?? ""}
                                    onChange={(e) => {
                                        const newSort = e.target.value || null;
                                        navigate(`/?${buildQS(params, { sort: newSort, page: 1 })}`);
                                    }}
                                >
                                    <option value="">Sort by</option>
                                    <option value="price">Price: Low to High</option>
                                    <option value="-price">Price: High to Low</option>
                                    <option value="title">Title: A-Z</option>
                                    <option value="-title">Title: Z-A</option>
                                </select>
                            </div>
                            <p>{`Showing ${(page - 1) * limit + 1}-${Math.min(page * limit, total)} of ${total}`}</p>
                        </div>
                    </div>

                    <div className="main__content__product-grid">
                        {products.map((p) => (
                            <div key={p.id} className="main__content__product-grid__item">
                                <Link to={`/products/${p.id}`}>
                                    <div className="main__content__product-grid__item__image">
                                        <img src={p.thumbnail} alt={p.title} />
                                    </div>
                                    <div className="main__content__product-grid__item__product">
                                        <p>{p.title}</p>
                                        <p>${p.price}</p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>

                    <div className="main__pagination">
                        <ul className="main__pagination__list">
                            <li className="main__pagination__list__item">
                                <Link to={`/?${buildQS(params, { page: Math.max(1, page - 1) })}`}>&laquo;</Link>
                            </li>
                            {Array.from({ length: pages })
                                .slice(0, 5)
                                .map((_, i) => {
                                    const p =
                                        i + Math.max(1, Math.min(page - 2, Math.max(1, pages - 4)));
                                    const selected = p === page ? "selected" : "";
                                    return (
                                        <li key={p} className={`main__pagination__list__item ${selected}`}>
                                            <Link to={`/?${buildQS(params, { page: p })}`}>{p}</Link>
                                        </li>
                                    );
                                })}
                            <li className="main__pagination__list__item">
                                <Link to={`/?${buildQS(params, { page: Math.min(pages, page + 1) })}`}>&raquo;</Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <aside className="main__sidebar">
                    <div className="main__sidebar__categories-container">
                        <p>Categories</p>
                        <ul className="main__sidebar__categories-container__list">
                            {allCategories.map((c) => {
                                const slug = String(c);
                                const isChecked = !!categories?.includes(slug);
                                return (
                                    <li key={slug}>
                                        <input
                                            className="main__sidebar__categories__list__input"
                                            type="checkbox"
                                            id={slug}
                                            checked={isChecked}
                                            onChange={(e) => {
                                                const current = params.getAll("category");
                                                const next = e.target.checked
                                                    ? Array.from(new Set([...current, slug]))
                                                    : current.filter((x) => x !== slug);
                                                navigate(`/?${buildQSArray(params, { category: next, page: 1 })}`);
                                            }}
                                        />
                                        <label htmlFor={slug} style={{ cursor: "pointer" }}>
                                            {slug.replace(/-/g, " ")}
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </aside>
            </main>
        </>
    );
}

function buildQS(params: URLSearchParams, patch: Record<string, any>) {
    const q = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
        if (v === null || v === undefined || v === "") q.delete(k);
        else q.set(k, String(v));
    });
    return q.toString();
}

function buildQSArray(params: URLSearchParams, patch: Record<string, any>) {
    const q = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
        q.delete(k); // limpar a chave
        if (Array.isArray(v)) {
            v.forEach((val) => q.append(k, String(val))); // múltiplos ?category=
        } else if (v !== null && v !== undefined && v !== "") {
            q.set(k, String(v));
        }
    });
    return q.toString();
}
