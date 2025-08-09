import { useEffect, useMemo, useState } from "react";
import Header from "~/components/Header";

type CartItem = { id:number; title:string; price:number; thumbnail:string; quantity:number };

export default function CartPage() {
    // Inicializa logo a partir do localStorage (sem pisar com [])
    const [cart, setCart] = useState<CartItem[]>(() => {
        try {
            const s = localStorage.getItem("cart");
            return s ? JSON.parse(s) : [];
        } catch {
            return [];
        }
    });

    // Sempre que o carrinho muda, persiste e notifica o Header
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
        window.dispatchEvent(new CustomEvent("cart:updated"));
    }, [cart]);

    const updateQty = (id:number, delta:number) =>
        setCart(items =>
            items
                .map(it =>
                    it.id === id ? { ...it, quantity: Math.max(1, it.quantity + delta) } : it
                )
                .filter(it => it.quantity > 0)
        );

    const removeItem = (id:number) =>
        setCart(items => items.filter(i => i.id !== id));

    const subtotal = useMemo(() =>
        cart.reduce((s, i) => s + i.price * i.quantity, 0), [cart]
    );
    const shipping = cart.length ? 20 : 0;
    const total = subtotal + shipping;

    return (
        <>
            <Header />
            <main className="main-cart">
                <div className="main-cart__list">
                    {cart.length === 0 ? (
                        <p style={{ padding: 16 }}>Your cart is empty.</p>
                    ) : (
                        <ul>
                            {cart.map(item => (
                                <li key={item.id} className="main-cart__list__item">
                                    <div className="main-cart__list__item__image">
                                        <img src={item.thumbnail} alt={item.title} />
                                    </div>
                                    <div className="main-cart__list__item__info">
                                        <div className="main-cart__list__item__info__header">
                                            <p>{item.title}</p>
                                            <p>${item.price.toFixed(2)}</p>
                                        </div>
                                        <div className="main-cart__list__item__info__action">
                                            <div className="main-cart__list__item__info__action__button">
                                                <ul>
                                                    <li style={{ cursor:"pointer" }} onClick={() => updateQty(item.id, -1)}>-</li>
                                                    <li>{item.quantity}</li>
                                                    <li style={{ cursor:"pointer" }} onClick={() => updateQty(item.id, +1)}>+</li>
                                                </ul>
                                            </div>
                                            <img
                                                className="main-cart__list__item__info__action__trash"
                                                src="/icons/trash.png"
                                                alt="Remove"
                                                onClick={() => removeItem(item.id)}
                                                style={{ cursor:"pointer" }}
                                            />
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="main-cart__summary">
                    <div className="main-cart__summary__header">
                        <h3>Cart Summary</h3>
                        <div className="main-cart__summary__header__details">
                            <div className="main-cart__summary__header__details__subtotal">
                                <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="main-cart__summary__header__details__shipping">
                                <span>Shipping</span><span>${shipping.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="main-cart__summary__header__details__total">
                            <span>Total</span><span>${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="main-cart__summary__button__checkout"><a href="#">Checkout</a></div>
                    <div className="main-cart__summary__button__paypal"><a href="#">Or pay with Paypal</a></div>

                    <form
                        className="main-cart__summary__promo-code"
                        onSubmit={(e)=>{e.preventDefault(); alert("Promo applied (stub)");}}
                    >
                        <div className="main-cart__summary__promo-code__input">
                            <label htmlFor="promo">Promo code</label>
                            <input type="text" placeholder="Enter code" id="promo" />
                        </div>
                        <input type="submit" value="Apply" className="main-cart__summary__promo-code__submit" />
                    </form>
                </div>
            </main>
        </>
    );
}
