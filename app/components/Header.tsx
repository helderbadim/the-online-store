import {useEffect, useState} from "react";
import { Link } from "react-router";


//Função para contar items do carrinho
function getCartCount(): number {
    try {
        const raw = localStorage.getItem("cart"); //tenta ir buscar dados do cart ao localStorage (retorna uma string JSON se existir, caso contrário retorna null)
        if (!raw) return 0; //se null ou "" retorna 0
        const arr = JSON.parse(raw) as Array<{ quantity?: number }>; //converte a string JSON num array com a propriedade quantity opcional
        return arr.reduce((sum, it) => sum + (it.quantity ?? 1), 0); //metodo array.reduce(callback (função chamada para cada elemento do arr), valorInicial)
    } catch {
        return 0; //caso o try dê erro devolve zero
    }
}



export default function Header() { //queremos export desta função
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(0);
    const navItems = ["Home", "Shop", "About", "Contact", "Blog"];

    useEffect(() => { //garante que quando o componente é montado este bloco de código corre apenas uma vez
        // inicializa a contagem do carrinho
        setCount(getCartCount());

        // função para atualizar o carrinho
        const refresh = () => setCount(getCartCount());

        //eventos chamados no objecto global e podemos disparar noutras paginas
        window.addEventListener("cart:updated", refresh); //ex: ao clicar em adicionar ao carrinho
        window.addEventListener("storage", refresh); // é disparado quando o localStorage muda noutro separador do browser

        return () => {//elimina os eventos do objeto global se o componente deixar de existir
            window.removeEventListener("cart:updated", refresh);
            window.removeEventListener("storage", refresh);
        };
    }, []);//empty array porque o useEffect só deve correr uma vez

    // @ts-ignore
    // @ts-ignore
    return (
        <>
            <header className="header">  {/* Em React usamos className em vez de class porque "class" é palavra reservada em JavaScrip */}
                <div className="header__title">
                    <h2>
                        <Link to="/">The Online Store</Link>  {/* Link vem do react router e usamos para que a página inteira não seja recarregada*/}
                    </h2>
                </div>

                <nav className="header__nav">
                    <ul className="header__nav__list">
                        {navItems.map((t, i) => ( //array naItems definido em cima || Para cada item do array, o .map() devolve um <li>
                            <li key={i} className="header__nav__list__item">
                                <Link to="/" onClick={() => setOpen(false)}> {/* todos os links vão parar à página inicial e clicar num elemento da lista fecha o menu mobile */}
                                    {t}{/* imprime o elemento t */}
                                </Link>
                                <span className="header__nav__list__span"></span>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="header__icons">
                    <ul className="header__icons__list">
                        <li className="header__icons__list__item">
                            <img src="/icons/search.png" alt="Search"/>
                        </li>
                        <li className="header__icons__list__item">
                            <img src="/icons/user.png" alt="User"/>
                        </li>
                        <li className="header__icons__list__item header__cart">
                            <Link to="/cart" aria-label="Open cart">
                                <img src="/icons/cart.png" alt=""/>
                                {count > 0 && <span
                                    className="header__cart__badge">{count}</span>} {/* só renderiza o span se o count for maior que 0 || poderiamos utilizar o if mas teria que ser fora do return ||  em alternativa também podemos usar o operador ternario - {count > 0 ? <span className="header__cart__badge">{count}</span> : null}  */}
                            </Link>
                        </li>
                    </ul>
                    <img
                        className="header__icons__hamburger"
                        src="/icons/hamburger.png"
                        alt="Menu"
                        onClick={() => setOpen(true)}
                    />
                </div>
            </header>

            <div className={`header__menu ${open ? "active" : ""}`}> {/* se o valor da variável open for true, o header ganha a classe active e o menu mobile abre */}
                <div className="header__menu__close-button">
                    <img src="/icons/close.png" alt="Close" onClick={() => setOpen(false)} /> {/* se clicarmos no botão fechar o valor da variável open passa a false */}
                </div>
                <ul className="header__menu__list">
                    {navItems.map((t, i) => ( //lista igual à navbar de cima, mas com uma classe diferente
                        <li key={i} className="header__menu__list__item">
                            <Link to="/" onClick={() => setOpen(false)}> {/* caso cliquemos num link o menu mobile fecha (open = false)   */}
                                {t}
                            </Link>
                        </li>
                    ))}
                </ul>
                <div className="header__menu__icons">
                    <ul className="header__menu__icons__list">
                        <li className="header__menu__icons__list__item">
                            <img src="/icons/search.png" alt="Search" />
                        </li>
                        <li className="header__menu__icons__list__item">
                            <img src="/icons/user.png" alt="User" />
                        </li>
                        <li className="header__menu__icons__list__item">
                            <Link to="/cart" onClick={() => setOpen(false)}>
                                <img src="/icons/cart.png" alt="Cart" />
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            <hr className="divider" />
        </>
    );
}
