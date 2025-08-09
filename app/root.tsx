import type { LinksFunction } from "react-router"; //é um tipo que define a função links() - usada para saber que
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import stylesHref from "./styles.css?url";

export const links: LinksFunction = () => ([
    { rel: "stylesheet", href: stylesHref },
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Roboto+Mono:ital,wght@0,100..700;1,100..700&family=Ubuntu:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500;1,700&display=swap"
    }
]);

export function meta() {
    return [{ title: "The Online Store" }];
}

export default function Root() {
    return (
        <html lang="en">
        <head>
            <meta charSet="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <Meta />
            <Links />
        </head>
        <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
        </body>
        </html>
    );
}
