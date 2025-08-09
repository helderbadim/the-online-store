import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "react-router";
import Header from "~/components/Header";

type Product = {
    id: number;
    title: string;
    price: number;
    description: string;
    images: string[];
};

export async function loader({ params }: LoaderFunctionArgs) {
    const id = params.id!;
    const res = await fetch(`https://dummyjson.com/products/${id}`);
    if (!res.ok) throw new Response("Product not found", { status: 404 });
    const product: Product = await res.json();
    return json({ product });
}

export default function ProductDetail() {
    const { product } = useLoaderData<typeof loader>();

    function addToCart() {
        const stored = localStorage.getItem("cart");
        const cart: any[] = stored ? JSON.parse(stored) : [];

        const i = cart.findIndex((it) => it.id === product.id);
        if (i >= 0) {
            cart[i].quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                thumbnail: product.images?.[0],
                quantity: 1,
            });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        // Notificar o Header (e outras tabs via 'storage' listener)
        window.dispatchEvent(new CustomEvent("cart:updated"));
    }

    return (
        <>
            <Header />
            <main className="main-product">
                <div className="main-product__image">
                    <img src={product.images?.[0]} alt={product.title} />
                </div>

                <div className="main-product__info">
                    <div className="main-product__info__header">
                        <h2>{product.title}</h2>
                        <h2>${product.price}</h2>
                    </div>

                    <div className="main-product__info__button">
                        <button onClick={addToCart}>Add to Cart</button>
                    </div>

                    <div className="main-product__info__about">
                        <p>Product Details</p>
                        <p>{product.description}</p>
                    </div>
                </div>
            </main>
        </>
    );
}
